const res = await fetch('http://localhost:5000/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'karasashrfy9qwb367@gmail.com', password: '@ssw0LX46rd!123' })
});
console.log(res.status);
const data = await res.json();
console.log(data);
