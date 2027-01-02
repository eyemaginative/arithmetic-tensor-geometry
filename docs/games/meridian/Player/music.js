'use strict';
const music=document.getElementById('music'),playing=document.getElementById('playing');
const tracks=[["Auric Drive","Music/Auric_Drive.mp3",116],["Twin Wake","Music/Twin_Wake.mp3",110],["Phase Runner","Music/Phase_Runner.mp3",90],["Signal Bloom","Music/Signal_Bloom.mp3",80],["Night Parallax","Music/Night_Parallax.mp3",80],["Counterflow","Music/Counterflow.mp3",75],["Flywheel","Music/Flywheel.mp3",80],["Parallax", "Music/Parallax.mp3", 87], ["Switchback", "Music/Switchback.mp3", 82], ["Heliac", "Music/Heliac.mp3", 89], ["Cross Current", "Music/04_Cross_Current.mp3", 104], ["Umbra", "Music/05_Umbra.mp3", 102], ["Relay Drive", "Music/06_Relay_Drive.mp3", 104], ["Stillwater", "Music/Stillwater.mp3", 90], ["Undercurrent", "Music/Undercurrent.mp3", 85], ["Afterglow", "Music/Afterglow.mp3", 91], ["Paired Light", "Music/01_Paired_Light.mp3", 88], ["Arc of Daylight", "Music/02_Arc_of_Daylight.mp3", 90], ["Aurelia in Transit", "Music/03_Aurelia_in_Transit.mp3", 100]],buttons=Array.from(document.querySelectorAll('[data-track]'));
let current=-1;
music.volume=0.4;
function start(index){
  current=index;
  buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
  const [name,src]=tracks[index];
  playing.textContent=(index<13?'Pulse':'Drift')+'   /   '+name;
  music.src=src;
  music.play().catch(e=>{if(index===current&&e.name!=='AbortError')playing.textContent=e.name==='NotAllowedError'?'Press Play to start':'Check the connection and try again.';});
}
buttons.forEach((el,i)=>el.addEventListener('click',()=>start(i)));
music.addEventListener('ended',()=>{if(current>=0)start(current<13?(current+1)%13:13+(current-12)%6);});
window.addEventListener('pagehide',()=>music.pause());
