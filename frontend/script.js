

const API = "http://127.0.0.1:8000";

window.onload = () => {
    if (localStorage.getItem("user_id")) {
        showApp();
    }
};

async function registerUser() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;

    if (pass.length > 4){
        alert("Password must be 4 characters long")
        return
    }
    
    const res = await fetch(`${API}/register`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ username: user, password: pass })
    });
    const data = await res.json();
    if (res.ok) alert("Registration Successful!");
    
    else alert(data.detail);
}

async function loginUser() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;
    const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ username: user, password: pass })
    });
    const data = await res.json();
    if (res.ok) {
        localStorage.setItem("user_id", data.user_id);
        localStorage.setItem("username", data.username);
        showApp();
    } else {
        alert(data.detail);
    }
}

function showApp() {
    document.getElementById("auth-section").style.display = "none";
    document.getElementById("app-section").style.display = "block";
    document.getElementById("displayUser").innerText = localStorage.getItem("username");
    loadMyExpenses();
}

function logout() {
    localStorage.clear();
    location.reload();
}

async function addExpense() {
    const title = document.getElementById("title").value;
    const amount = document.getElementById("amount").value;
    const userId = localStorage.getItem("user_id");

    if (!title || !amount) return alert("Please fill all fields");

    await fetch(`${API}/expenses/`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            title: title,
            amount: parseFloat(amount),
            user_id: parseInt(userId)
        })
    });

    document.getElementById("title").value = "";
    document.getElementById("amount").value = "";
    loadMyExpenses();
    alert("Expense Added!");
}

async function loadMyExpenses() {
    const userId = localStorage.getItem("user_id");
    const res = await fetch(`${API}/expenses/${userId}`);
    const data = await res.json();
    const list = document.getElementById("myExpenses");
    list.innerHTML = "";
    data.forEach(exp => {
        list.innerHTML += `<div class="expense-item">₹${exp.amount} - ${exp.title}</div>`;
    });
}


async function loadSettlement() {
    const res = await fetch(`${API}/balances`);
    const data = await res.json();
    
    console.log(data); 

    const div = document.getElementById("settlementView");
    
    
    if (!data.total_spent && data.total_spent !== 0) {
        div.innerHTML = "<p style='color:red;'>Data not properly load</p>";
        return;
    }

    div.innerHTML = `
        <div style="background: #eef; padding: 10px; border-radius: 5px; text-align: center; margin-bottom: 10px;">
            <strong>Total Group Expense: ₹${data.total_spent}</strong><br>
            <small>Per Person Share: ₹${data.share_per_person}</small>
        </div>
    `;

    data.balances.forEach(item => {
        let statusColor = item.balance >= 0 ? "green" : "red";
        let statusText = item.balance >= 0 
            ? `+ ₹${item.balance} Extra paid` 
            : `- ₹${Math.abs(item.balance)} Amount due`;
        
        div.innerHTML += `
            <div class="user-box" style="border-left: 5px solid ${statusColor}; margin-bottom:10px; padding:10px; background:#f9f9f9;">
                <strong>${item.username}</strong> Pay ₹${item.total_spent} <br>
                <span style="color: ${statusColor}; font-weight: bold;">${statusText}</span>
            </div>
        `;
    });
}