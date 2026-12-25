import { LocalBackend } from "./services/local-backend.js";
import { state,setProfile } from "./state.js";
import { initRouter } from "./router.js";
import { createAsciiBackground } from "./ascii.js";
import { renderProfile } from "./profile-view.js";
import { fillEditor,readEditor,addLink,renderEditorLinks,renderEditorGallery } from "./editor.js";

const $=id=>document.getElementById(id);const backend=new LocalBackend();const ascii=createAsciiBackground($("ascii-canvas"),true);let toastTimer;
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600);}
async function refresh(){const profile=await backend.getProfile();setProfile(profile);renderProfile(profile);fillEditor(profile);document.documentElement.dataset.theme=profile.theme;ascii.setEnabled(profile.asciiEnabled);}
function bind(){
  initRouter();
  $("profile-form").addEventListener("submit",async e=>{e.preventDefault();try{const patch=readEditor(state.profile);const saved=await backend.saveProfile(patch);setProfile(saved);renderProfile(saved);fillEditor(saved);document.documentElement.dataset.theme=saved.theme;ascii.setEnabled(saved.asciiEnabled);toast("Profile saved in this browser.");}catch(err){toast(err.message);}});
  $("add-link-btn").addEventListener("click",async()=>{try{const next=addLink(state.profile);const saved=await backend.saveProfile(next);setProfile(saved);renderEditorLinks(saved.links);toast("Link added. Save your profile to keep it.");}catch(e){toast(e.message);}});
  $("editor-links").addEventListener("click",async e=>{const btn=e.target.closest("[data-remove-link]");if(!btn)return;const links=state.profile.links.filter((_,i)=>i!==Number(btn.dataset.removeLink));const saved=await backend.saveProfile({links});setProfile(saved);renderEditorLinks(saved.links);renderProfile(saved);});
  $("avatar-input").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>8*1024*1024)throw new Error("Avatar must be smaller than 8 MB.");const avatarUrl=await backend.uploadMedia(file,"avatar");const saved=await backend.saveProfile({avatarUrl});setProfile(saved);$("avatar-preview").src=avatarUrl;renderProfile(saved);toast("Avatar updated locally.");}catch(err){toast(err.message);}e.target.value="";});
  $("gallery-input").addEventListener("change",async e=>{const files=[...e.target.files||[]];try{if(state.profile.gallery.length+files.length>12)throw new Error("Maximum 12 gallery images.");let gallery=[...state.profile.gallery];for(const file of files){if(file.size>8*1024*1024)throw new Error(`${file.name} is larger than 8 MB.`);gallery.push(await backend.uploadMedia(file,"gallery"));}const saved=await backend.saveProfile({gallery});setProfile(saved);renderEditorGallery(saved.gallery);renderProfile(saved);toast("Gallery updated locally.");}catch(err){toast(err.message);}e.target.value="";});
  $("share-btn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href.split("#")[0]+`#profile/${encodeURIComponent(state.profile.handle)}`);toast("Copied a local preview URL. It will not work on another device until a backend/public profile route is implemented.");}catch{toast("Clipboard access is unavailable in this browser.");}});
  $("search-input").addEventListener("input",async e=>{const results=await backend.searchProfiles(e.target.value);const host=$("search-results");host.replaceChildren();for(const p of results){const el=document.createElement("div");el.className="link-card";el.textContent=`${p.name} · @${p.handle}`;host.append(el);}});
  $("theme-input").addEventListener("change",e=>document.documentElement.dataset.theme=e.target.value);
  $("ascii-toggle").addEventListener("change",e=>ascii.setEnabled(e.target.checked));
  $("export-btn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({version:2,profile:state.profile},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="persona-cs-backup.json";a.click();URL.revokeObjectURL(url);});
  $("import-input").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!data.profile||typeof data.profile!=="object")throw new Error("Invalid backup file.");const saved=await backend.saveProfile(data.profile);setProfile(saved);await refresh();toast("Backup imported.");}catch(err){toast(err.message);}e.target.value="";});
  $("reset-btn").addEventListener("click",async()=>{if(!confirm("Reset this browser's Persona CS preview? Export a backup first if needed."))return;localStorage.removeItem("pcs_v2_profile");await refresh();toast("Local preview reset.");});
}
await refresh();bind();
