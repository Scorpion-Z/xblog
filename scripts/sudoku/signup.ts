// Supabase Edge Function: sudoku-signup. Public POST, no pre-existing login.
// Caller cannot choose the domain, user ID, role or any other auth fields.
const origin = "https://scorpion-z.github.io"
const headers = {
 "Access-Control-Allow-Origin":origin,
 "Access-Control-Allow-Methods":"POST, OPTIONS",
 "Access-Control-Allow-Headers":"apikey, content-type, authorization",
 "Cache-Control":"no-store"
}
const reply=(status:number,code:string)=>Response.json({code},{status,headers})
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{headers})
 if(req.method!=="POST" || (req.headers.has("origin")&&req.headers.get("origin")!==origin))return reply(403,"denied")
 if(Number(req.headers.get("content-length"))>1024)return reply(413,"size")
 try{
  const {name,password}=await req.json()
  if(typeof name!=="string"||! /^[a-z][a-z0-9_]{3,23}$/.test(name)||
     typeof password!=="string"||password.length<10||new TextEncoder().encode(password).length>72||
     !/[a-zA-Z]/.test(password)||!/[0-9]/.test(password))return reply(400,"format")
  const url=Deno.env.get("SUPABASE_URL")!
  const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  const send=(path:string,body:object)=>fetch(url+path,{method:"POST",headers:{
   "Content-Type":"application/json",apikey:key,Authorization:"Bearer "+key
  },body:JSON.stringify(body)})
  const ip=req.headers.get("cf-connecting-ip")||req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim()||"unknown"
  const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ip+":"+Math.floor(Date.now()/900000)))
  const bucket_id=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,"0")).join("")
  const limited=await send("/rest/v1/rpc/sudoku_signup_limit",{bucket_id})
  if(!limited.ok)return reply(503,"limit_unavailable")
  if(await limited.json()!==true)return reply(429,"slow_down")
  const result=await send("/auth/v1/admin/users",{
   email:name+"@players.sudoku.invalid",password,email_confirm:true
  })
  if(result.ok)return reply(201,"registered")
  const err=await result.json()
  if(["email_exists","user_already_exists"].includes(err.error_code)||result.status===409)return reply(409,"taken")
  return reply(result.status===429?429:422,err.error_code==="weak_password"?"weak":"invalid")
 }catch{return reply(400,"request")}
})
