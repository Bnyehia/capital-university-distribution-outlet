import pg from 'pg';
import XLSX from 'xlsx';
import fs from 'node:fs';
const database=new pg.Pool({connectionString:process.env.DATABASE_URL});
const connection=await database.connect();
try {
 await connection.query(fs.readFileSync(new URL('../schema.sql', import.meta.url),'utf8'));
 const book=XLSX.readFile(process.argv[2]);
 const sheet=book.Sheets[book.SheetNames[0]];
 const rows=XLSX.utils.sheet_to_json(sheet,{header:1,raw:true}).slice(1).filter(r=>r.some(v=>v!==null&&v!==undefined));
 await connection.query('BEGIN');
 const existing=await connection.query('SELECT count(*) FROM cards');
 if(Number(existing.rows[0].count)) throw Error('Target database already contains records; import aborted');
 for(let i=0;i<rows.length;i+=1000){
   const batch=rows.slice(i,i+1000);
   const vals=batch.flatMap(r=>Array.from({length:6},(_,j)=>r[j]==null?null:j===0&&/^\d+$/.test(String(r[j]).trim())?String(Number(r[j])):String(r[j]).trim()));
   const sql='INSERT INTO cards(serial,name,national,faculty,student,phone) VALUES '+batch.map((_,k)=>'('+Array.from({length:6},(_,j)=>'$'+(k*6+j+1)).join(',')+')').join(',');
   await connection.query(sql, vals);
 }
 await connection.query('COMMIT');
 console.log('Imported rows:',rows.length);
} catch(error) {
 await connection.query('ROLLBACK');
 throw error;
} finally {
 connection.release();
 await database.end();
}
