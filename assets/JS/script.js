class UserManager{
    currentLogin = localStorage.getItem("currentLogin");
    getCurrentLogin(){
        return this.currentLogin;
    }
    setCurrentLogin(userName){
        this.currentLogin = userName;
        localStorage.setItem("currentLogin", userName);
    }
    userExists(userName){
        const user = localStorage.getItem("user:" + userName);
        return user !== null;
    }
    signup(userName, password){
        if (this.userExists(userName)) throw Error("User already exists");
        this.setUser(userName, password);
    }

    setUser(userName, password){
        localStorage.setItem("user:" + userName, JSON.stringify({"name": userName, "password": password}));
        this.login(userName, password);
    }

    login(userName, password){
        if (!this.userExists(userName)) throw Error("User does not exists");
        const user = localStorage.getItem("user:" + userName);
        const data = JSON.parse(user)
        if (password !== data.password) throw Error("Password do not match");
        this.setCurrentLogin(userName);
    }
};
const user = new UserManager;
class ManageExpenses{
    expensesNames = [];
    constructor(){
        if (!user.getCurrentLogin()) return;
        const data = JSON.parse(localStorage.getItem(user.getCurrentLogin() + "expensesNames"));
        if (data === null) return;
        this.expensesNames = [...data];
    }

    refreshExpensesNames(){
        const data = JSON.parse(localStorage.getItem(user.getCurrentLogin() + "expensesNames"));
        this.expensesNames = [];
        if (data === null) return;
        this.expensesNames = [...data];
    }
    getExpenses(name){
        if (user.getCurrentLogin() === null) throw Error("User not logged in");
        const expense = JSON.parse(localStorage.getItem(user.getCurrentLogin() + "expense:" + name));
        return expense;
    }
    addExpenses(name, amount, date, category){ // Also replaces
        localStorage.setItem(user.getCurrentLogin() + "expense:" + name, JSON.stringify({"name": name, "amount": amount, "date": date, "category": category}));
        if (!this.expensesNames.includes(name))
            this.expensesNames.push(name);
        localStorage.setItem(user.getCurrentLogin() + "expensesNames", JSON.stringify(this.expensesNames));
    }
    deleteExpenses(name){
        localStorage.removeItem(user.getCurrentLogin() + "expense:" + name);
        this.expensesNames = this.expensesNames.filter(v => v !== name);
        localStorage.setItem(user.getCurrentLogin() + "expensesNames", JSON.stringify(this.expensesNames));
    }
    getExpensesNames(){
        return this.expensesNames;
    }
};
const expenses = new ManageExpenses;

let isSignUp = false;
function signup(){
    isSignUp = true;
}
function login(){
    isSignUp = false;
}

const username = document.getElementById("username");
const usernamehelper = document.getElementById("usernamehelp");

const password = document.getElementById("password");
const perror = document.getElementById("perror");

const button = document.getElementById("submit");

if (button !== null){
    button.addEventListener("click", () => {
        if (isSignUp){
            if (username.value === ""){
                username.setAttribute("class", username.getAttribute("class").replace("is-valid", "").replace("is-invalid", "") + " is-invalid");
                usernamehelper.innerHTML = "Please enter your username";
            }
            else if (user.userExists(username.value)){
                username.setAttribute("class", username.getAttribute("class").replace("is-valid", "").replace("is-invalid", "") + " is-invalid");
                usernamehelper.innerHTML = "User already exists";
            }
            else {
                username.setAttribute("class", username.getAttribute("class").replace("is-valid", "").replace("is-invalid", "") + " is-valid");
                usernamehelper.innerHTML = "";
                if (password.value.length < 8 || password.value.length > 20){
                    password.setAttribute("class", password.getAttribute("class").replace("is-valid", "").replace("is-invalid", "") + " is-invalid");
                }
                else {
                    user.signup(username.value, password.value);
                    password.setAttribute("class", password.getAttribute("class").replace("is-valid", "").replace("is-invalid", "") + " is-valid");
                    password.value = "";
                    username.value = "";
                    location.href = "index.html";
                    expenses.refreshExpensesNames();
                }
            }
        }
        else {
            if (username.value === ""){
                username.setAttribute("class", username.getAttribute("class").replace("is-valid", "").replace("is-invalid", "") + " is-invalid");
                usernamehelper.innerHTML = "Please enter your username";
            }
            else if (!user.userExists(username.value)){
                username.setAttribute("class", username.getAttribute("class").replace("is-valid", "").replace("is-invalid", "") + " is-invalid");
                usernamehelper.innerHTML = "User does not exists";
            }
            else {
                username.setAttribute("class", username.getAttribute("class").replace("is-valid", "").replace("is-invalid", "") + " is-valid");
                usernamehelper.innerHTML = "";
                try {
                    user.login(username.value, password.value);
                    password.setAttribute("class", password.getAttribute("class").replace("is-valid", "").replace("is-invalid", "") + " is-valid");
                    password.value = "";
                    username.value = "";
                    location.href = "index.html";
                    expenses.refreshExpensesNames();
                } catch (err) {
                    password.setAttribute("class", password.getAttribute("class").replace("is-valid", "").replace("is-invalid", "") + " is-invalid");
                    perror.innerHTML = "Invalid password";
                }
            }
        }
    });
}


let isAscending = true;
const sort = document.getElementById("sort");
if (sort)
    sort.addEventListener("click", () => {
        isAscending = !isAscending;
        if (isAscending)
            sort.innerHTML = '<i class="bi bi-caret-up-fill"></i>';
        else sort.innerHTML = '<i class="bi bi-caret-down-fill"></i>';
        showExpenses();
    });

let expName = null;
function editExp(name){
    expName = name;
    const data = expenses.getExpenses(name);
    document.getElementById("expn").innerHTML = data.name;
    document.getElementById("eexpamount").value = data.amount;
    document.getElementById("eexpdate").value = data.date;
    document.getElementById("eexpcat").value = data.category;
}

const eexpedit = document.getElementById("eexpedit");

if (eexpedit !== null){
    eexpedit.addEventListener("click", () => {
        let isValid = true;
        
        const amount = document.getElementById("eexpamount");
        const date = document.getElementById("eexpdate");
        const cat = document.getElementById("eexpcat");

        const ahelp = document.getElementById("eexpamounthelp");
        const dhelp = document.getElementById("eexpdatethelp");
        const chelp = document.getElementById("eexpcathelp");

        if (amount.value === ""){
            setInputValid(amount, false, ahelp, "Please enter amount here");
            isValid = false;
        }
        else
            setInputValid(amount, true, ahelp, "");

        if (date.value === ""){
            setInputValid(date, false, dhelp, "Please enter expense date");
            isValid = false;
        }
        else 
            setInputValid(date, true, dhelp, "");

        if (cat.value === ""){
            setInputValid(cat, false, chelp, "Please enter expense category");
            isValid = false;
        }
        else
            setInputValid(cat, true, chelp, "");
        
        if (isValid){
            expenses.addExpenses(expName, amount.value, date.value, cat.value);
            expName = null;
            amount.value = "";
            date.value = "";
            cat.value = "";
        }
        showExpenses();
    });
}

function deleteExp(name){
    expenses.deleteExpenses(name);
    showExpenses();
}

let filterC = null;
const filter = document.getElementById("fbtn");
if (filter){
    filter.addEventListener("click", () => {
        const cat = document.getElementById("catFilter");
        filterC = cat.value;
        showExpenses();
    });
}

function showExpenses(){
    document.getElementById("expenses-enpty-message").innerHTML = "";
    const addexpenses = document.querySelector("#addexpenses .modal-body");
    if (user.getCurrentLogin() === null){
        addexpenses.innerHTML = "You are not logged in";
        addexpenses.setAttribute("class", addexpenses.getAttribute("class") + " text-center")
        document.getElementById("signupmodal").setAttribute("class", document.getElementById("signupmodal").getAttribute("class").replace("d-none", ""))
        document.getElementById("expadd").setAttribute("class", document.getElementById("expadd") + " d-none")
        return document.getElementById("expenses-enpty-message").innerHTML = "You are not logged in. Login first";
    }
    if (expenses.getExpensesNames().length < 1)
        document.getElementById("expenses-enpty-message").innerHTML = "No expenses has been found";
    const holder = document.getElementById("expenses-holder");
    holder.innerHTML = "";
    let list = expenses.getExpensesNames();
    list = list.map(v => expenses.getExpenses(v)).sort((a, b) => isAscending? (new Date(a.date).getTime() - new Date(b.date).getTime()): (new Date(b.date).getTime() - new Date(a.date).getTime())).filter(v => v.category === filterC || filterC === null || filterC === "");
    list.forEach(v => {
        holder.innerHTML += `
            <tr>
                <td>${v.name}</td>
                <td>${v.amount}</td>
                <td>${new Date(v.date).toLocaleString()}</td>
                <td>${v.category}</td>
                <td class="justify-content-evenly">
                    <button type="button" class="btn btn-warning text-dark" data-bs-toggle="modal" data-bs-target="#editexpense" onclick="editExp('${v.name}')">
                        <i class="bi bi-pencil-fill"></i>
                    </button>
                    <button type="button" class="btn btn-danger text-white" onclick="deleteExp('${v.name}')">
                        <i class="bi bi-trash3-fill"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

function setInputValid(input, isValid, textarea, text){
    input.setAttribute("class", input.getAttribute("class").replace("is-valid", "").replace("is-invalid", "") + (isValid? " is-valid": " is-invalid"))
    textarea.innerHTML = text;

}

const expadd = document.getElementById("expadd");
if (expadd !== null){
    expadd.addEventListener("click", () => {
        let isValid = true;
        const name = document.getElementById("expname");
        const amount = document.getElementById("expamount");
        const date = document.getElementById("expdate");
        const cat = document.getElementById("expcat");

        const nhelp = document.getElementById("expnamehelp");
        const ahelp = document.getElementById("expamounthelp");
        const dhelp = document.getElementById("expdatethelp");
        const chelp = document.getElementById("expcathelp");
        if (name.value === ""){
            setInputValid(name, false, nhelp, "Please enter expense name");
            isValid = false;
        }
        else if (expenses.getExpensesNames().includes(name.value)){
            setInputValid(name, false, nhelp, "Expense name already exists");
            isValid = false;
        }
        else
            setInputValid(name, true, nhelp, "");

        if (amount.value === ""){
            setInputValid(amount, false, ahelp, "Please enter amount here");
            isValid = false;
        }
        else
            setInputValid(amount, true, ahelp, "");

        if (date.value === ""){
            setInputValid(date, false, dhelp, "Please enter expense date");
            isValid = false;
        }
        else 
            setInputValid(date, true, dhelp, "");

        if (cat.value === ""){
            setInputValid(cat, false, chelp, "Please enter expense category");
            isValid = false;
        }
        else
            setInputValid(cat, true, chelp, "");
        
        if (isValid){
            expenses.addExpenses(name.value, amount.value, date.value, cat.value);
            name.value = "";
            amount.value = "";
            date.value = "";
            cat.value = "";
            showExpenses();
        }
    });
}
