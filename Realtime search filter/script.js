document.addEventListener("DOMContentLoaded", () => {

let students = [];

const searchInput = document.getElementById("searchInput");
const results = document.getElementById("results");
const suggestions = document.getElementById("suggestions");
const resultCount = document.getElementById("resultCount");
const filterType = document.getElementById("filterType");

const chatToggle = document.getElementById("chatToggle");
const chatbot = document.getElementById("chatbot");
const closeChat = document.getElementById("closeChat");
const chatInput = document.getElementById("chatInput");
const chatBox = document.getElementById("chatBox");

const profileModal = document.getElementById("profileModal");
const profileDetails = document.getElementById("profileDetails");
const closeModal = document.getElementById("closeModal");

const voiceBtn = document.getElementById("voiceBtn");

/* Load CSV */
fetch("students.csv")
.then(res => res.text())
.then(data => {
    const rows = data.split("\n");
    rows.forEach(row => {
        const col = row.split(",");
        if(col[1] && !isNaN(col[1])){
            students.push({
                regd: col[1].trim(),
                name: col[2]?.trim() || "Unknown",
                mentor: col[3]?.trim() || "Not Assigned",
                contact: col[4]?.trim() || "N/A"
            });
        }
    });
});

/* Search */
searchInput.addEventListener("input", () => {
    const q = searchInput.value.toLowerCase();
    results.innerHTML = "";
    suggestions.innerHTML = "";
    if(!q) return;

    const filtered = students.filter(s=>{
        if(filterType.value==="name")
            return s.name.toLowerCase().includes(q);
        if(filterType.value==="regd")
            return s.regd.includes(q);
        if(filterType.value==="mentor")
            return s.mentor.toLowerCase().includes(q);
        return s.name.toLowerCase().includes(q) ||
               s.regd.includes(q) ||
               s.mentor.toLowerCase().includes(q);
    });

    resultCount.innerText = filtered.length + " Results Found";

    filtered.slice(0,5).forEach(s=>{
        const div = document.createElement("div");
        div.innerText = s.name;
        div.onclick = ()=>{
            searchInput.value = s.name;
            searchInput.dispatchEvent(new Event("input"));
        };
        suggestions.appendChild(div);
    });

    filtered.forEach(s=>{
        results.innerHTML += `
        <div class="card" onclick='openProfile(${JSON.stringify(s)})'>
            <b>${s.name}</b><br>
            Regd: ${s.regd}<br>
            Mentor: ${s.mentor}
        </div>`;
    });
});

/* Profile Modal */
window.openProfile = function(student){
    profileDetails.innerHTML = `
        <h2>${student.name}</h2>
        <p><b>Registration:</b> ${student.regd}</p>
        <p><b>Mentor:</b> ${student.mentor}</p>
        <p><b>Contact:</b> ${student.contact}</p>
    `;
    profileModal.style.display = "block";
}

closeModal.onclick = ()=> profileModal.style.display="none";
window.onclick = e=>{
    if(e.target===profileModal)
        profileModal.style.display="none";
}

/* Chat Toggle */
chatToggle.onclick = ()=> chatbot.style.display="block";
closeChat.onclick = ()=> chatbot.style.display="none";

/* Typing Effect */
function typeEffect(text){
    let i=0;
    let botDiv=document.createElement("div");
    botDiv.innerHTML="<b>BOT:</b> ";
    chatBox.appendChild(botDiv);

    let span=document.createElement("span");
    botDiv.appendChild(span);

    let interval=setInterval(()=>{
        span.innerHTML+=text.charAt(i);
        i++;
        chatBox.scrollTop=chatBox.scrollHeight;
        if(i>=text.length) clearInterval(interval);
    },25);
}

/* Chat */
chatInput.addEventListener("keypress", e=>{
    if(e.key!=="Enter") return;

    const q=chatInput.value.toLowerCase();
    chatInput.value="";
    chatBox.innerHTML+=`<div><b>You:</b> ${q}</div>`;

    const found=students.find(s=>
        q.includes(s.name.toLowerCase()) ||
        q.includes(s.regd)
    );

    if(found){
        typeEffect(
            `Name: ${found.name} | Regd: ${found.regd} | Mentor: ${found.mentor} | Contact: ${found.contact}`
        );
    } else {
        typeEffect("Student not found.");
    }
});

/* Voice */
voiceBtn.onclick=()=>{
    if(!('webkitSpeechRecognition' in window)){
        alert("Voice not supported");
        return;
    }
    const rec=new webkitSpeechRecognition();
    rec.lang="en-IN";
    rec.start();
    rec.onresult=e=>{
        searchInput.value=e.results[0][0].transcript;
        searchInput.dispatchEvent(new Event("input"));
    };
};

});