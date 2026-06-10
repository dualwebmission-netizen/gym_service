import { createClient }
from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabase = createClient(
  'https://woixrzybriyyeneblrmd.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndvaXhyenlicml5eWVuZWJscm1kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4MTE0NDgsImV4cCI6MjA5NjM4NzQ0OH0.xutnm4rl_Sqc8-BbB5uLH2-uO3QHdsdFfclD_ZSbGgs'
);

const loginBtn = document.getElementById('loginBtn');

loginBtn.addEventListener('click', async () => {

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  const { data, error } = await supabase.auth.signInWithPassword({
    email: "gym@gmail.com",
    password: "gym"
  });

  if (error) {
    document.getElementById('errorMsg').textContent = "Invalid email or password";
    return;
  }

  window.location.href = "admin.html";
});