import pg from 'pg';
import crypto from 'node:crypto';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
const equal = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const sign = text => crypto.createHmac('sha256', process.env.SESSION_SECRET).update(text).digest('hex');
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!process.env.SESSION_SECRET || !process.env.DATABASE_URL) return res.status(503).json({ error: 'النظام غير مهيأ. الرجاء التواصل مع المسؤول.' });
    if (req.method !== 'POST') return res.status(405).json({error:'طريقة الطلب غير مسموحة'});
    const {action, username, password, type, value, id} = req.body || {};
    if (action === 'login') {
      const found = await pool.query('SELECT username,salt,hash FROM users WHERE username=$1', [String(username || '').slice(0, 200)]);
      const user = found.rows[0];
      if (!user || typeof password !== 'string' || password.length > 256 || !equal(crypto.scryptSync(password, user.salt, 64).toString('hex'), user.hash)) return res.status(401).json({error:'اسم المستخدم أو كلمة المرور غير صحيحة'});
      const token = Buffer.from(JSON.stringify({u:user.username,exp:Date.now()+8*3600000})).toString('base64url');
      res.setHeader('Set-Cookie', `session=${token}.${sign(token)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`);
      return res.json({ok:true});
    }
    const cookie = (req.headers.cookie || '').match(/(?:^|; )session=([^;]+)/)?.[1] || '';
    const [token, sig] = cookie.split('.');
    if (!token || !equal(sig, sign(token))) return res.status(401).json({error:'يجب تسجيل الدخول أولاً'});
    let session;
    try { session = JSON.parse(Buffer.from(token, 'base64url').toString()); } catch { return res.status(401).json({error:'جلسة غير صالحة'}); }
    if (session.exp < Date.now() || typeof session.u !== 'string') return res.status(401).json({error:'انتهت الجلسة'});
    if (action === 'logout') {
      res.setHeader('Set-Cookie','session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict');
      return res.json({ok:true});
    }
    if (action === 'search') {
      const rules = {national:/^\d{14}$/,serial:/^\d{1,4}$/,student:/^\d{9}$/};
      if (!Object.hasOwn(rules, type) || typeof value !== 'string' || !rules[type].test(value)) return res.status(400).json({error:'تحقق من الرقم المدخل'});
      const match = type === 'serial' ? String(Number(value)) : value;
      const results = await pool.query(`SELECT id,serial,name,national,faculty,student,phone,delivered_by,delivered_at FROM cards WHERE ${type}=$1 ORDER BY id LIMIT 101`,[match]);
      return res.json({rows:results.rows.slice(0,100),more:results.rows.length>100});
    }
    if (action === 'deliver') {
      if (!/^\d+$/.test(String(id))) return res.status(400).json({error:'معرف غير صالح'});
      const result = await pool.query('UPDATE cards SET delivered_by=$1, delivered_at=NOW() WHERE id=$2 AND delivered_at IS NULL RETURNING id,serial,name,national,faculty,student,phone,delivered_by,delivered_at',[session.u,id]);
      if (result.rowCount) return res.json({row:result.rows[0]});
      const old = await pool.query('SELECT id,serial,name,national,faculty,student,phone,delivered_by,delivered_at FROM cards WHERE id=$1',[id]);
      return res.status(409).json({error:'سبق تسليم الكارت أو لم يتم العثور عليه',row:old.rows[0]||null});
    }
    return res.status(400).json({error:'عملية غير معروفة'});
  } catch (err) {
    console.error('Request failed:',err.code || err.name);
    return res.status(500).json({error:'حدث خطأ في النظام'});
  }
}