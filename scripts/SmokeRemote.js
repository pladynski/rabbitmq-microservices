"use strict";
const { RuntimeBridge, WsConnectionData } = require("hypertube-nodejs-sdk");
function env(k,f){const v=process.env[k];return v&&v.trim()?v.trim():f;}
function fail(m){console.log("SMOKE TEST FAILED: "+m);throw new Error(m);}
async function facade(host,typeName){return RuntimeBridge.webSocket(new WsConnectionData(host)).nodejs().getType(typeName).execute();}
async function main(){
  const callerPid=process.pid;
  const ms01Host=env("MS01_GRAFT_HOST","ws://127.0.0.1:21380/ws");
  const ms02Host=env("MS02_GRAFT_HOST","ws://127.0.0.1:21390/ws");
  console.log("== Graftcode min smoke (RabbitMQ amqplib -> Graft, remote nodes) ==");
  console.log("caller pid          = "+callerPid);
  console.log("ms01 host           = "+ms01Host);
  console.log("ms02 host           = "+ms02Host);
  const m1=await facade(ms01Host,"MicroService01Facade");
  const m2=await facade(ms02Host,"MicroService02Facade");
  const ms01Pid=(await m1.invokeStaticMethod("hostPid").execute()).getValue();
  const ms02Pid=(await m2.invokeStaticMethod("hostPid").execute()).getValue();
  console.log("ms01.hostPid()      = "+ms01Pid);
  console.log("ms02.hostPid()      = "+ms02Pid);
  if(ms01Pid===callerPid)fail("ms01.hostPid() equals caller pid — call stayed in-process");
  if(ms02Pid===callerPid)fail("ms02.hostPid() equals caller pid — call stayed in-process");
  if(ms01Pid===ms02Pid)fail("ms01 and ms02 share a pid — they must be two nodes");
  const greet02="Greetings from the Micro Service #01";
  const got02=(await m2.invokeStaticMethod("receiveMessage", greet02).execute()).getValue();
  console.log("MicroService02Facade.receiveMessage() = "+got02);
  if(String(got02)!==greet02)fail("expected ms02 to receive greetings from #01, got "+got02);
  const last02=(await m2.invokeStaticMethod("lastReceived").execute()).getValue();
  const cnt02=(await m2.invokeStaticMethod("receivedCount").execute()).getValue();
  console.log("ms02.lastReceived() = "+last02+" count="+cnt02);
  if(String(last02)!==greet02)fail("ms02 lastReceived mismatch: "+last02);
  if(Number(cnt02)<1)fail("ms02 receivedCount < 1");
  const greet01="Greetings from the Micro Service #02";
  const got01=(await m1.invokeStaticMethod("receiveMessage", greet01).execute()).getValue();
  console.log("MicroService01Facade.receiveMessage() = "+got01);
  if(String(got01)!==greet01)fail("expected ms01 to receive greetings from #02, got "+got01);
  const last01=(await m1.invokeStaticMethod("lastReceived").execute()).getValue();
  const cnt01=(await m1.invokeStaticMethod("receivedCount").execute()).getValue();
  console.log("ms01.lastReceived() = "+last01+" count="+cnt01);
  if(String(last01)!==greet01)fail("ms01 lastReceived mismatch: "+last01);
  if(Number(cnt01)<1)fail("ms01 receivedCount < 1");
  console.log("REMOTE PROOF: caller pid="+callerPid+" ms01 pid="+ms01Pid+" ms02 pid="+ms02Pid+" — Hypertube crossed WS to other processes.");
  console.log("SMOKE TEST PASSED");
  process.exit(0);
}
main().catch(e=>{console.error(e);process.exit(1);});
