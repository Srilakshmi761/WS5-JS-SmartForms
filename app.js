

// 

// Get the all form element
const form = document.getElementById('signupForm');
const summary = document.getElementById('error-summary');
const companySection = document.getElementById('companyFields');

const fields = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    password: document.getElementById('password'),
    phone: document.getElementById('phone'),
    companyToggle: document.getElementById('companyToggle'),
    company: document.getElementById('company'), 
    hp: document.getElementById('hp') 
};

const errorEls = {
    name: document.getElementById('nameError'),
    email: document.getElementById('emailError'),
    password: document.getElementById('passwordError'),
    phone: document.getElementById('phoneError'),
    country: document.getElementById('countryError'),
    company: document.getElementById('companyError') 
};

const DRAFT_KEY = 'signupDraft'; 

// Mark invalid and show error message
function setInvalid(el, msgEl) {
    const invalid = !el.checkValidity();
    el.setAttribute('aria-invalid', String(invalid));
    msgEl.textContent = el.validationMessage || '';
    return !invalid;
}

// Custom validation example
function validateName() {
    const el = fields.name;
    el.setCustomValidity('');
    if (el.validity.valueMissing) {
        el.setCustomValidity('Please enter your name');
    } else if (el.value.trim().length < 2) { 
        el.setCustomValidity('Name must be at least 2 characters long');
    }
    return setInvalid(el, errorEls.name);
}

// company fields toggle
fields.companyToggle.addEventListener('change', () => { 
    companySection.hidden = !fields.companyToggle.checked;
    if (!companySection.hidden) {
        fields.company.setAttribute('required', '');
    } else {
        fields.company.removeAttribute('required');
        errorEls.company.textContent = '';
        fields.company.setAttribute('aria-invalid', 'false');
    }
    buildSummary();
});

// Error summary builder
function buildSummary() {
    const problems = [];
    if (!validateName()) problems.push('Name: ' + fields.name.validationMessage);

    if (problems.length) {
        summary.classList.remove('visually-hidden');
        summary.innerHTML = 'Please fix the following:<br>' + problems.join('<br>'); 
    } else {
        summary.classList.add('visually-hidden');
        summary.innerHTML = '';
    }
}

// save draft to local storage
function saveDraft() {
    const data = {
        name: fields.name.value,
        email: fields.email.value,
        phone: fields.phone.value,
        companyToggle: fields.companyToggle.checked,
        company: fields.company.value
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); 
}

// Restore draft on load    
function restoreDraft() {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    fields.name.value = d.name || '';
    fields.email.value = d.email || '';
    fields.phone.value = d.phone || '';
    fields.companyToggle.checked = Boolean(d.companyToggle);
    companySection.hidden = !fields.companyToggle.checked;
    fields.company.value = d.company || '';
}
restoreDraft();

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate required fields (extend as needed)
    const validName = validateName();
    if (!validName) {
        buildSummary();
        return;
    }

    // Honeypot check
    if (fields.hp && fields.hp.value) {
        alert('Submission blocked due to bot detection.');
        return; 
    }

    const payload = {
        name: fields.name.value,
        email: fields.email.value,
        phone: fields.phone.value,
        company: fields.companyToggle.checked ? fields.company.value : '',
        time: new Date().toISOString()
    };

    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        alert('Submitted successfully. Demo ID: ' + data.id);
    } catch (err) {
        console.error(err);
        alert('Submission failed. Please try again.');
    }
});

