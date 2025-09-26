const socket = io();

// DOM Elements
const chatArea = document.querySelector('#chatArea');
const form = document.querySelector('#composer');
const input = document.querySelector('#messageInput');
const anonToggleNote = document.querySelector('#anonToggleNote');

let appearAnonymous = false;

// Function to render a message
function renderMessage(msg) {
    const wrap = document.createElement('div');
    wrap.className = 'message';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';

    const author = document.createElement('div');
    author.className = 'msg-author';
    // Use the sender_name from the database, which could be 'Abhay Shukla', 'Anonymous', etc.
    author.innerText = msg.sender_name;

    const content = document.createElement('div');
    content.className = 'message-content';
    content.innerText = msg.content;

    const time = document.createElement('div');
    time.className = 'msg-time';
    time.innerText = new Date(msg.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Add read receipt checkmark if message is from "You"
    if (msg.sender_name === 'You' && !msg.is_anonymous) {
        wrap.classList.add('msg-right');
        const readReceipt = document.createElement('span');
        readReceipt.className = 'read-receipt';
        readReceipt.innerHTML = '✓'; // Simple checkmark
        time.appendChild(readReceipt);
    }

    bubble.appendChild(author);
    bubble.appendChild(content);
    bubble.appendChild(time);

    const avatar = document.createElement('div');
    avatar.className = 'avatar-small';
    // In a real app, you'd have different images. For now, we'll use initials.
    const initial = document.createElement('span');
    initial.innerText = msg.sender_name.charAt(0);
    avatar.appendChild(initial);
    
    if (msg.is_anonymous) {
        avatar.classList.add('anon-circle');
        initial.innerText = ''; // No initial for anonymous
    }

    wrap.appendChild(avatar);
    wrap.appendChild(bubble);

    chatArea.appendChild(wrap);
    chatArea.scrollTop = chatArea.scrollHeight;
}

// Load initial messages
async function load() {
    try {
        const res = await fetch('/api/messages');
        const data = await res.json();
        chatArea.innerHTML = '';
        data.forEach(renderMessage);
        chatArea.scrollTop = chatArea.scrollHeight;
    } catch (error) {
        console.error("Failed to load messages:", error);
    }
}
load();

// Send message
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    // In a real app, 'sender_name' would come from a logged-in user's profile.
    // For this assignment, "You" is a good placeholder for the current user.
    const payload = {
        sender_name: appearAnonymous ? 'Anonymous' : 'You',
        content: text,
        is_anonymous: appearAnonymous
    };

    input.value = '';
    
    try {
        await fetch('/api/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } catch (error) {
        console.error("Failed to send message:", error);
    }
});

// Receive broadcasted messages
socket.on('new_message', (msg) => {
    renderMessage(msg);
});

// Ctrl + A to toggle anonymity
window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        appearAnonymous = !appearAnonymous;
        if (anonToggleNote) {
            anonToggleNote.innerText = appearAnonymous
                ? "Now you're appearing as Anonymous!"
                : "Now you're appearing as yourself!";
            anonToggleNote.classList.toggle('anon-active-note', appearAnonymous);
        }
    }
});