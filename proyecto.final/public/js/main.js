const API = "http://localhost:3000/api";

// ================================
// CARGAR SERVICIOS DESDE LA BD
// ================================
async function cargarServicios() {
  try {
    const res = await fetch(`${API}/servicios`);
    const servicios = await res.json();

    const container = document.getElementById("services-container");
    container.innerHTML = "";

    const iconos = [
      "fa-code",
      "fa-mobile-alt",
      "fa-building",
      "fa-cube",
      "fa-store",
    ];

    servicios.forEach((servicio, index) => {
      container.innerHTML += `
        <div class="service-card glass">
          <div class="service-icon">
            <i class="fas ${iconos[index] || "fa-star"}"></i>
          </div>
          <h3>${servicio.nombre}</h3>
          <p>${servicio.descripcion}</p>
        </div>
      `;
    });
  } catch (err) {
    console.error("Error cargando servicios:", err);
  }
}

// ================================
// FORMULARIO DE CONTACTO
// ================================
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nombre = document.getElementById("nombre").value;
    const email = document.getElementById("email").value;
    const mensaje = document.getElementById("mensaje").value;

    try {
      const res = await fetch(`${API}/contacto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, email, mensaje }),
      });

      const data = await res.json();
      const msgDiv = document.getElementById("contact-message");
      msgDiv.innerHTML = `<p style="color:#00f0ff">✅ ${data.mensaje}</p>`;
      contactForm.reset();
    } catch (err) {
      console.error("Error enviando mensaje:", err);
    }
  });
}

// ================================
// LOGIN
// ================================
const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("usuario", JSON.stringify(data.usuario));

        // Redirigir según rol
        if (data.usuario.rol === "admin") {
          window.location.href = "/dashboard.html";
        } else {
          window.location.href = "/";
        }
      } else {
        document.querySelector("#login-form .auth-message") ||
          alert(data.error || "❌ Error al iniciar sesión");
      }
    } catch (err) {
      console.error("Error en login:", err);
    }
  });
}

// ================================
// REGISTRO
// ================================
const registerForm = document.getElementById("register-form");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nombre = document.getElementById("reg-nombre").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value;
    const msgDiv = document.querySelector("#register-form .auth-message");

    // Validar nombre
    if (!nombre) {
      msgDiv.innerHTML = "❌ El nombre es obligatorio";
      msgDiv.style.color = "red";
      return;
    }

    // Validar email
    if (!email) {
      msgDiv.innerHTML = "❌ El email es obligatorio";
      msgDiv.style.color = "red";
      return;
    }
    // Validar formato email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      msgDiv.innerHTML = "❌ Ingresa un email válido (ejemplo@correo.com)";
      msgDiv.style.color = "red";
      return;
    }

    // Validar contraseña
    if (password.length < 8) {
      msgDiv.innerHTML = "❌ La contraseña debe tener mínimo 8 caracteres";
      msgDiv.style.color = "red";
      return;
    }

    if (!/[A-Z]/.test(password)) {
      msgDiv.innerHTML = "❌ Debe tener al menos una mayúscula";
      msgDiv.style.color = "red";
      return;
    }

    if (!/[0-9]/.test(password)) {
      msgDiv.innerHTML = "❌ Debe tener al menos un número";
      msgDiv.style.color = "red";
      return;
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      msgDiv.innerHTML =
        "❌ Debe tener al menos un carácter especial (!@#$%&*)";
      msgDiv.style.color = "red";
      return;
    }

    try {
      const res = await fetch(`${API}/auth/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, email, password }),
      });

      const data = await res.json();

      if (data.id) {
        msgDiv.innerHTML = "✅ Cuenta creada, ahora inicia sesión";
        msgDiv.style.color = "#00f0ff";
        registerForm.reset();
      } else {
        msgDiv.innerHTML = data.error || "❌ Error al registrarse";
        msgDiv.style.color = "red";
      }
    } catch (err) {
      console.error("Error en registro:", err);
    }
  });
}

// ================================
// CERRAR SESIÓN
// ================================
function cerrarSesion() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
  window.location.href = "/";
}

// ================================
// INICIAR
// ================================
cargarServicios();

// ================================
// MODAL LOGIN/REGISTER
// ================================
const authModal = document.getElementById("auth-modal");
const btnLogin = document.getElementById("btn-login-modal");
const btnRegister = document.getElementById("btn-register-modal");
const closeModal = document.querySelector(".close-modal");
const tabBtns = document.querySelectorAll(".tab-btn");
const authForms = document.querySelectorAll(".auth-form");

// Abrir modal en Login
btnLogin.addEventListener("click", () => {
  authModal.classList.add("active");
  tabBtns.forEach((b) => b.classList.remove("active"));
  authForms.forEach((f) => f.classList.remove("active"));
  document.querySelector('[data-target="login-form"]').classList.add("active");
  document.getElementById("login-form").classList.add("active");
});

// Abrir modal en Registro
btnRegister.addEventListener("click", () => {
  authModal.classList.add("active");
  tabBtns.forEach((b) => b.classList.remove("active"));
  authForms.forEach((f) => f.classList.remove("active"));
  document
    .querySelector('[data-target="register-form"]')
    .classList.add("active");
  document.getElementById("register-form").classList.add("active");
});

// Cerrar modal
closeModal.addEventListener("click", () => {
  authModal.classList.remove("active");
});

// Cerrar clicking afuera
authModal.addEventListener("click", (e) => {
  if (e.target === authModal) authModal.classList.remove("active");
});

// Tabs dentro del modal
tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabBtns.forEach((b) => b.classList.remove("active"));
    authForms.forEach((f) => f.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.target).classList.add("active");
  });
});
