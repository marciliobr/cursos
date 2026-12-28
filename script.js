(function () {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  const navLinks = document.querySelectorAll(".site-nav a");
  const form = document.querySelector("#contato-form");
  const statusBox = document.querySelector("#form-status");
  const yearEl = document.querySelector("#ano-atual");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const whatsappNumber = "5574999207278";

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
    const telefone = form.elements.telefone;
    const assunto = form.elements.assunto;
    const mensagem = form.elements.mensagem;
    let valid = true;

    if (!nome.value.trim() || nome.value.trim().length < 3) {
      valid = setFieldState(nome, false, "Informe seu nome completo.") && valid;
    } else {
      setFieldState(nome, true);
    }

    const phoneDigits = onlyDigits(telefone.value);
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      valid = setFieldState(telefone, false, "Informe um WhatsApp com DDD.") && valid;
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

  function buildWhatsAppUrl() {
    const nome = form.elements.nome.value.trim();
    const empresa = form.elements.empresa.value.trim();
    const telefone = form.elements.telefone.value.trim();
    const assunto = form.elements.assunto.value;
    const mensagem = form.elements.mensagem.value.trim();
    const linhas = [
      "Olá, MM Contabilidade e Gestão.",
      "Nome: " + nome,
      "WhatsApp: " + telefone,
    ];
    if (empresa) linhas.push("Empresa: " + empresa);
    linhas.push("Assunto: " + assunto);
    linhas.push("Mensagem: " + mensagem);
    return "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(linhas.join("\n"));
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

      const url = buildWhatsAppUrl();
      statusBox.classList.add("is-visible", "is-success");
      statusBox.innerHTML = 'Abrindo o WhatsApp com a sua mensagem. Se a janela não abrir, <a href="' + url + '" target="_blank" rel="noopener noreferrer">toque aqui para continuar</a>.';
      statusBox.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  setHeaderState();
  setActiveLink();
  window.addEventListener("scroll", function () {
    setHeaderState();
    setActiveLink();
  }, { passive: true });
})();
