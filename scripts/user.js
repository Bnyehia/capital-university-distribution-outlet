import pg from 'pg';
import crypto from 'node:crypto';
const username=process.argv[2],password=process.env.NEW_USER_PASSWORD;
if (!username || !password || password.length < 12) throw Error('Set username and NEW_USER_PASSWORD (minimum 12 characters)');
const db=new pg.Pool({connectionString:process.env.DATABASE_URL});
const salt=crypto.randomBytes(24).toString('hex');
try {
 await db.query('INSERT INTO users(username,salt,hash) VALUES($1,$2,$3)', [username,salt,crypto.scryptSync(password,salt,64).toString('hex')]);
 console.log('Employee account created');
} finally { await db.end(); }
