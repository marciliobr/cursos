(function () {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  const navLinks = document.querySelectorAll('.site-nav a[href^="#"]');
  const form = document.querySelector("#contato-form");
  const statusBox = document.querySelector("#form-status");
  const yearEl = document.querySelector("#ano-atual");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function setHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  function closeMenu() {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
    nav.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  function openMenu() {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "true");
    nav.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      if (expanded) {
        closeMenu();
        toggle.setAttribute("aria-label", "Abrir menu");
      } else {
        openMenu();
        toggle.setAttribute("aria-label", "Fechar menu");
      }
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (event) {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", id);
    });
  });

  const sections = document.querySelectorAll("main section[id]");
  const sectionLinks = document.querySelectorAll('.site-nav a[href^="#"]');

  function setActiveLink() {
    let current = "";
    sections.forEach(function (section) {
      const top = section.getBoundingClientRect().top;
      if (top <= 120) current = section.id;
    });
    sectionLinks.forEach(function (link) {
      const match = link.getAttribute("href") === "#" + current;
      link.classList.toggle("is-active", match);
    });
  }

  if (!reduceMotion) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );

    document.querySelectorAll(".reveal").forEach(function (el) {
      observer.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  function onlyDigits(value) {
    return value.replace(/\D/g, "");
  }

  function formatPhone(value) {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 6) return "(" + digits.slice(0, 2) + ") " + digits.slice(2);
    if (digits.length <= 10) {
      return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 6) + "-" + digits.slice(6);
    }
    return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 7) + "-" + digits.slice(7);
  }

  function setFieldState(field, valid, message) {
    const wrapper = field.closest(".field");
    const error = wrapper ? wrapper.querySelector(".field-error") : null;
    if (!wrapper) return valid;
    wrapper.classList.toggle("is-invalid", !valid);
    field.setAttribute("aria-invalid", valid ? "false" : "true");
    if (error && message) error.textContent = message;
    return valid;
  }

  function validateForm() {
    if (!form) return false;
    const nome = form.elements.nome;
    const email = form.elements.email;
    const telefone = form.elements.telefone;
    const assunto = form.elements.assunto;
    const mensagem = form.elements.mensagem;
    let valid = true;

    if (!nome.value.trim() || nome.value.trim().length < 3) {
      valid = setFieldState(nome, false, "Informe seu nome completo.") && valid;
    } else {
      setFieldState(nome, true);
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    if (!emailOk) {
      valid = setFieldState(email, false, "Informe um e-mail válido.") && valid;
    } else {
      setFieldState(email, true);
    }

    const phoneDigits = onlyDigits(telefone.value);
    if (telefone.value.trim() && (phoneDigits.length < 10 || phoneDigits.length > 11)) {
      valid = setFieldState(telefone, false, "Informe um telefone com DDD, ou deixe em branco.") && valid;
    } else {
      setFieldState(telefone, true);
    }

    if (!assunto.value) {
      valid = setFieldState(assunto, false, "Selecione o assunto do contato.") && valid;
    } else {
      setFieldState(assunto, true);
    }

    if (!mensagem.value.trim() || mensagem.value.trim().length < 12) {
      valid = setFieldState(mensagem, false, "Descreva sua necessidade com pelo menos 12 caracteres.") && valid;
    } else {
      setFieldState(mensagem, true);
    }

    return valid;
  }

  if (form) {
    const telefone = form.elements.telefone;
    telefone.addEventListener("input", function () {
      telefone.value = formatPhone(telefone.value);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!statusBox) return;

      statusBox.className = "form-status";
      statusBox.textContent = "";

      if (!validateForm()) {
        statusBox.classList.add("is-visible", "is-error");
        statusBox.textContent = "Revise os campos destacados antes de enviar.";
        const firstInvalid = form.querySelector(".is-invalid input, .is-invalid select, .is-invalid textarea");
        if (firstInvalid) firstInvalid.focus();
        statusBox.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
        return;
      }

      statusBox.classList.add("is-visible", "is-success");
      statusBox.textContent =
        "Mensagem registrada neste envio demonstrativo. Em um ambiente real, a MM Contabilidade e Gestão receberia o contato pelos canais oficiais.";
      form.reset();
      form.querySelectorAll(".field").forEach(function (field) {
        field.classList.remove("is-invalid");
      });
      statusBox.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    });
  }

  setHeaderState();
  setActiveLink();
  window.addEventListener("scroll", function () {
    setHeaderState();
    setActiveLink();
  }, { passive: true });
})();
