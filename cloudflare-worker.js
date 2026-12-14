// Cloudflare Worker example. Add GEMINI_API_KEY as a Worker Secret.
// Set GEMINI_MODEL as a Worker variable to a currently supported model.
// Keep this secret on the server; never put it in app.js or GitHub.
export default {
 async fetch(request, env) {
  const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
  if(request.method==="OPTIONS") return new Response("",{headers:cors});
  if(request.method!=="POST") return new Response("Method not allowed",{status:405,headers:cors});
  try {
   const {message="",image=null}=await request.json();
   if(!message && !image) return Response.json({error:"Empty message"},{status:400,headers:cors});
   const parts=[{text:"You are a supportive daily habits companion. Reply in friendly Arabic. Be nonjudgmental about missed workouts, travel, busy days and food. Do not give calorie targets, weight-loss plans, body-image judgments, diagnoses, or medical treatment. Encourage balanced meals, enjoyable movement, rest, and talking to a trusted adult or qualified professional for health concerns. If the user describes immediate danger or severe distress, encourage contacting a trusted adult and local emergency support. Treat image contents cautiously; describe only food or gym equipment, not bodies. User message: "+message}];
   if(image) parts.push({inline_data:{mime_type:"image/jpeg",data:image}});
   const model=env.GEMINI_MODEL || "gemini-2.5-flash";
   const url=`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
   const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},body:JSON.stringify({contents:[{parts}],generationConfig:{temperature:0.7,maxOutputTokens:700}})});
   const j=await r.json();
   if(!r.ok) return Response.json({error:"AI provider request failed"},{status:502,headers:cors});
   const reply=j.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"لم أتمكن من إنشاء رد.";
   return Response.json({reply},{headers:{...cors,"Content-Type":"application/json"}});
  } catch(e){return Response.json({error:"Bad request"},{status:400,headers:cors});}
 }
};