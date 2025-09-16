// ===== THEME MANAGEMENT =====
class ThemeManager {
  constructor() {
    this.theme = localStorage.getItem("theme") || "dark";
    this.themeToggle = document.getElementById("themeToggle");
    this.init();
  }

  init() {
    this.setTheme(this.theme);
    this.themeToggle.addEventListener("click", () => this.toggleTheme());
  }

  setTheme(theme) {
    this.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }

  toggleTheme() {
    const newTheme = this.theme === "dark" ? "light" : "dark";
    this.setTheme(newTheme);
  }
}

// ===== NAVIGATION MANAGEMENT =====
class NavigationManager {
  constructor() {
    this.nav = document.getElementById("main-nav");
    this.mobileToggle = document.getElementById("mobileMenuToggle");
    this.navLinks = document.querySelectorAll('#main-nav a[href^="#"]');
    this.sections = document.querySelectorAll("section[id]");
    this.init();
  }

  init() {
    this.setupSmoothScrolling();
    this.setupMobileMenu();
    this.setupActiveNavigation();
    this.setupScrollSpy();
  }

  setupSmoothScrolling() {
    this.navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const targetId = link.getAttribute("href");
        const targetSection = document.querySelector(targetId);

        if (targetSection) {
          const offsetTop = targetSection.offsetTop - 100;
          window.scrollTo({
            top: offsetTop,
            behavior: "smooth",
          });

          // Close mobile menu if open
          this.closeMobileMenu();
        }
      });
    });
  }

  setupMobileMenu() {
    if (this.mobileToggle) {
      this.mobileToggle.addEventListener("click", () => {
        this.toggleMobileMenu();
      });
    }

    // Close mobile menu when clicking outside
    document.addEventListener("click", (e) => {
      if (!this.nav.contains(e.target)) {
        this.closeMobileMenu();
      }
    });
  }

  toggleMobileMenu() {
    this.nav.classList.toggle("mobile-open");
    this.mobileToggle.classList.toggle("active");
  }

  closeMobileMenu() {
    this.nav.classList.remove("mobile-open");
    this.mobileToggle.classList.remove("active");
  }

  setupActiveNavigation() {
    // Set initial active state
    this.updateActiveNavigation();
  }

  setupScrollSpy() {
    let ticking = false;

    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          this.updateActiveNavigation();
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  updateActiveNavigation() {
    const scrollPosition = window.scrollY + 150;
    let activeSection = null;

    this.sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;

      if (
        scrollPosition >= sectionTop &&
        scrollPosition < sectionTop + sectionHeight
      ) {
        activeSection = section.getAttribute("id");
      }
    });

    // Update active nav link
    this.navLinks.forEach((link) => {
      const href = link.getAttribute("href").substring(1);
      if (href === activeSection) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }
}

// ===== SCROLL ANIMATIONS =====
class ScrollAnimations {
  constructor() {
    this.observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    };
    this.init();
  }

  init() {
    this.setupIntersectionObserver();
    this.setupParallaxEffects();
    this.animateSkillBars();
  }

  setupIntersectionObserver() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");

          // Trigger skill bar animations
          if (entry.target.classList.contains("skills-grid")) {
            this.animateSkillBars();
          }

          // Stagger animations for grid items
          this.staggerGridAnimations(entry.target);
        }
      });
    }, this.observerOptions);

    // Observe all fade-up elements
    document
      .querySelectorAll(".fade-up, .slide-left, .slide-right")
      .forEach((el) => {
        observer.observe(el);
      });
  }

  staggerGridAnimations(container) {
    const gridItems = container.querySelectorAll(
      ".skill-card, .project-card, .testimonial-card"
    );
    gridItems.forEach((item, index) => {
      setTimeout(() => {
        item.style.animationDelay = `${index * 0.1}s`;
        item.classList.add("animate");
      }, index * 100);
    });
  }

  setupParallaxEffects() {
    let ticking = false;

    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          this.updateParallax();
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  updateParallax() {
    const scrolled = window.pageYOffset;
    const rate = scrolled * -0.5;

    // Parallax background
    const bgAnimation = document.querySelector(".bg-animation");
    if (bgAnimation) {
      bgAnimation.style.transform = `translateY(${rate}px)`;
    }

    // Parallax profile photo
    const profilePhoto = document.querySelector(".profile-photo");
    if (profilePhoto && scrolled < window.innerHeight) {
      profilePhoto.style.transform = `translateY(${scrolled * 0.3}px)`;
    }
  }

  animateSkillBars() {
    const skillCards = document.querySelectorAll(".skill-card");
    skillCards.forEach((card, index) => {
      const skillBar = card.querySelector(".skill-bar");
      if (skillBar) {
        const level = skillBar.getAttribute("data-level");
        setTimeout(() => {
          skillBar.style.setProperty("--skill-width", `${level}%`);
          skillBar.style.width = `${level}%`;
        }, index * 200);
      }
    });
  }
}

// ===== PROJECT FILTERING =====
class ProjectFilter {
  constructor() {
    this.filterButtons = document.querySelectorAll(".filter-btn");
    this.projectCards = document.querySelectorAll(".project-card");
    this.init();
  }

  init() {
    this.filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.getAttribute("data-filter");
        this.filterProjects(filter);
        this.updateActiveFilter(button);
      });
    });
  }

  filterProjects(filter) {
    this.projectCards.forEach((card) => {
      const category = card.getAttribute("data-category");

      if (filter === "all" || category === filter) {
        card.style.display = "block";
        card.style.opacity = "0";
        card.style.transform = "scale(0.8)";

        // Animate in
        setTimeout(() => {
          card.style.transition = "all 0.3s ease";
          card.style.opacity = "1";
          card.style.transform = "scale(1)";
        }, 100);
      } else {
        card.style.transition = "all 0.3s ease";
        card.style.opacity = "0";
        card.style.transform = "scale(0.8)";

        setTimeout(() => {
          card.style.display = "none";
        }, 300);
      }
    });
  }

  updateActiveFilter(activeButton) {
    this.filterButtons.forEach((button) => {
      button.classList.remove("active");
    });
    activeButton.classList.add("active");
  }
}

// ===== CONTACT FORM =====
class ContactForm {
  constructor() {
    this.form = document.getElementById("contactForm");
    this.submitButton = null;
    this.init();
  }

  init() {
    if (this.form) {
      this.submitButton = this.form.querySelector('button[type="submit"]');
      this.form.addEventListener("submit", (e) => this.handleSubmit(e));
      this.setupFormValidation();
    }
  }

  setupFormValidation() {
    const inputs = this.form.querySelectorAll(".form-input");
    inputs.forEach((input) => {
      input.addEventListener("blur", () => this.validateField(input));
      input.addEventListener("input", () => this.clearFieldError(input));
    });
  }

  validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = "";

    // Remove existing error styling
    this.clearFieldError(field);

    // Basic validation
    if (field.hasAttribute("required") && !value) {
      isValid = false;
      errorMessage = "This field is required";
    } else if (field.type === "email" && value && !this.isValidEmail(value)) {
      isValid = false;
      errorMessage = "Please enter a valid email address";
    }

    if (!isValid) {
      this.showFieldError(field, errorMessage);
    }

    return isValid;
  }

  showFieldError(field, message) {
    field.classList.add("error");
    field.style.borderColor = "var(--error)";

    // Create error message if it doesn't exist
    let errorElement = field.parentNode.querySelector(".error-message");
    if (!errorElement) {
      errorElement = document.createElement("div");
      errorElement.className = "error-message";
      errorElement.style.color = "var(--error)";
      errorElement.style.fontSize = "0.8rem";
      errorElement.style.marginTop = "0.5rem";
      field.parentNode.appendChild(errorElement);
    }
    errorElement.textContent = message;
  }

  clearFieldError(field) {
    field.classList.remove("error");
    field.style.borderColor = "";

    const errorElement = field.parentNode.querySelector(".error-message");
    if (errorElement) {
      errorElement.remove();
    }
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  async handleSubmit(e) {
    e.preventDefault();

    // Validate all fields
    const inputs = this.form.querySelectorAll(".form-input");
    let isFormValid = true;

    inputs.forEach((input) => {
      if (!this.validateField(input)) {
        isFormValid = false;
      }
    });

    if (!isFormValid) {
      this.showMessage("Please fix the errors above", "error");
      return;
    }

    // Show loading state
    this.setSubmitButtonLoading(true);

    try {
      // Simulate form submission (replace with actual API call)
      await this.simulateFormSubmission();

      // Show success message
      this.showMessage(
        "Message sent successfully! I'll get back to you soon.",
        "success"
      );
      this.form.reset();
    } catch (error) {
      this.showMessage("Failed to send message. Please try again.", "error");
    } finally {
      this.setSubmitButtonLoading(false);
    }
  }

  setSubmitButtonLoading(loading) {
    if (loading) {
      this.submitButton.disabled = true;
      this.submitButton.innerHTML =
        '<i class="fas fa-spinner fa-spin"></i> Sending...';
      this.submitButton.style.opacity = "0.7";
    } else {
      this.submitButton.disabled = false;
      this.submitButton.innerHTML =
        '<span class="btn-text">Send Message</span><i class="fas fa-paper-plane"></i>';
      this.submitButton.style.opacity = "1";
    }
  }

  showMessage(message, type) {
    // Remove existing message
    const existingMessage = this.form.querySelector(".form-message");
    if (existingMessage) {
      existingMessage.remove();
    }

    // Create new message
    const messageElement = document.createElement("div");
    messageElement.className = `form-message ${type}`;
    messageElement.textContent = message;

    // Style the message
    messageElement.style.padding = "1rem";
    messageElement.style.borderRadius = "10px";
    messageElement.style.marginTop = "1rem";
    messageElement.style.textAlign = "center";
    messageElement.style.fontWeight = "500";

    if (type === "success") {
      messageElement.style.background = "rgba(34, 197, 94, 0.1)";
      messageElement.style.color = "var(--success)";
      messageElement.style.border = "1px solid rgba(34, 197, 94, 0.3)";
    } else {
      messageElement.style.background = "rgba(239, 68, 68, 0.1)";
      messageElement.style.color = "var(--error)";
      messageElement.style.border = "1px solid rgba(239, 68, 68, 0.3)";
    }

    this.form.appendChild(messageElement);

    // Auto-remove message after 5 seconds
    setTimeout(() => {
      if (messageElement.parentNode) {
        messageElement.remove();
      }
    }, 5000);
  }

  simulateFormSubmission() {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate success (90% of the time)
        if (Math.random() > 0.1) {
          resolve();
        } else {
          reject(new Error("Submission failed"));
        }
      }, 2000);
    });
  }
}

// ===== INTERACTIVE EFFECTS =====
class InteractiveEffects {
  constructor() {
    this.init();
  }

  init() {
    this.setupCursorEffects();
    this.setupCardInteractions();
    this.setupButtonEffects();
    this.setupTiltEffects();
  }

  setupCursorEffects() {
    if (window.innerWidth > 768) {
      this.createCustomCursor();
    }
  }

  createCustomCursor() {
    const cursor = document.createElement("div");
    cursor.className = "custom-cursor";
    cursor.style.cssText = `
      position: fixed;
      width: 20px;
      height: 20px;
      background: var(--primary);
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      opacity: 0.7;
      transition: transform 0.1s ease;
      mix-blend-mode: difference;
    `;
    document.body.appendChild(cursor);

    let mouseX = 0,
      mouseY = 0;
    let cursorX = 0,
      cursorY = 0;

    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    // Smooth cursor follow
    const animateCursor = () => {
      cursorX += (mouseX - cursorX) * 0.1;
      cursorY += (mouseY - cursorY) * 0.1;
      cursor.style.left = cursorX - 10 + "px";
      cursor.style.top = cursorY - 10 + "px";
      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    // Cursor interactions
    const interactiveElements = document.querySelectorAll(
      "a, button, .skill-card, .project-card, .filter-btn"
    );
    interactiveElements.forEach((el) => {
      el.addEventListener("mouseenter", () => {
        cursor.style.transform = "scale(2)";
        cursor.style.background = "var(--secondary)";
      });
      el.addEventListener("mouseleave", () => {
        cursor.style.transform = "scale(1)";
        cursor.style.background = "var(--primary)";
      });
    });
  }

  setupCardInteractions() {
    const cards = document.querySelectorAll(
      ".skill-card, .project-card, .testimonial-card"
    );

    cards.forEach((card) => {
      // Magnetic effect
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        card.style.transform = `translateX(${x * 0.05}px) translateY(${
          y * 0.05
        }px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });

      // Glowing border effect
      card.addEventListener("mouseenter", () => {
        card.style.boxShadow = "0 0 30px rgba(99, 102, 241, 0.3)";
      });

      card.addEventListener("mouseleave", () => {
        card.style.boxShadow = "";
      });
    });
  }

  setupButtonEffects() {
    const buttons = document.querySelectorAll(".btn");

    buttons.forEach((button) => {
      // Ripple effect
      button.addEventListener("click", (e) => {
        const ripple = document.createElement("span");
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.cssText = `
          position: absolute;
          width: ${size}px;
          height: ${size}px;
          left: ${x}px;
          top: ${y}px;
          background: rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          transform: scale(0);
          animation: ripple 0.6s linear;
          pointer-events: none;
        `;

        button.style.position = "relative";
        button.style.overflow = "hidden";
        button.appendChild(ripple);

        setTimeout(() => {
          ripple.remove();
        }, 600);
      });
    });

    // Add ripple animation
    if (!document.querySelector("#ripple-style")) {
      const style = document.createElement("style");
      style.id = "ripple-style";
      style.textContent = `
        @keyframes ripple {
          to {
            transform: scale(4);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }

  setupTiltEffects() {
    const tiltElements = document.querySelectorAll(".project-card");

    tiltElements.forEach((element) => {
      element.addEventListener("mousemove", (e) => {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const x = (e.clientX - centerX) / (rect.width / 2);
        const y = (e.clientY - centerY) / (rect.height / 2);

        element.style.transform = `perspective(1000px) rotateY(${
          x * 5
        }deg) rotateX(${y * -5}deg)`;
      });

      element.addEventListener("mouseleave", () => {
        element.style.transform = "";
      });
    });
  }
}

// ===== PERFORMANCE OPTIMIZATION =====
class PerformanceOptimizer {
  constructor() {
    this.init();
  }

  init() {
    this.setupLazyLoading();
    this.preloadCriticalResources();
    this.optimizeScrolling();
  }

  setupLazyLoading() {
    // Lazy load images
    const images = document.querySelectorAll("img[data-src]");

    if ("IntersectionObserver" in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.removeAttribute("data-src");
            imageObserver.unobserve(img);
          }
        });
      });

      images.forEach((img) => imageObserver.observe(img));
    } else {
      // Fallback for browsers without IntersectionObserver
      images.forEach((img) => {
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
      });
    }
  }

  preloadCriticalResources() {
    // Preload important assets
    const criticalResources = [
      "/assets/images/hero-bg.jpg",
      "/assets/images/profile.jpg",
    ];

    criticalResources.forEach((resource) => {
      const link = document.createElement("link");
      link.rel = "preload";
      link.href = resource;
      link.as = "image";
      document.head.appendChild(link);
    });
  }

  optimizeScrolling() {
    // Throttle scroll events
    let ticking = false;

    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          // Dispatch custom throttled scroll event
          window.dispatchEvent(new CustomEvent("scrollThrottled"));
          ticking = false;
        });
        ticking = true;
      }
    });
  }
}

// ===== ACCESSIBILITY ENHANCEMENTS =====
class AccessibilityEnhancements {
  constructor() {
    this.init();
  }

  init() {
    this.setupKeyboardNavigation();
    this.setupFocusManagement();
    this.setupScreenReaderSupport();
    this.setupReducedMotion();
  }

  setupKeyboardNavigation() {
    // Add keyboard support for interactive elements
    const interactiveElements = document.querySelectorAll(
      ".skill-card, .project-card, .filter-btn"
    );

    interactiveElements.forEach((element) => {
      if (!element.getAttribute("tabindex")) {
        element.setAttribute("tabindex", "0");
      }

      element.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          element.click();
        }
      });
    });
  }

  setupFocusManagement() {
    // Improve focus visibility
    const focusableElements = document.querySelectorAll(
      "a, button, input, textarea, [tabindex]"
    );

    focusableElements.forEach((element) => {
      element.addEventListener("focus", () => {
        element.style.outline = "2px solid var(--primary)";
        element.style.outlineOffset = "2px";
      });

      element.addEventListener("blur", () => {
        element.style.outline = "";
        element.style.outlineOffset = "";
      });
    });
  }

  setupScreenReaderSupport() {
    // Add aria-labels where needed
    const navToggle = document.querySelector(".mobile-menu-toggle");
    if (navToggle && !navToggle.getAttribute("aria-label")) {
      navToggle.setAttribute("aria-label", "Toggle mobile menu");
    }

    // Add live region for dynamic content updates
    if (!document.querySelector("#live-region")) {
      const liveRegion = document.createElement("div");
      liveRegion.id = "live-region";
      liveRegion.setAttribute("aria-live", "polite");
      liveRegion.setAttribute("aria-atomic", "true");
      liveRegion.style.cssText =
        "position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden;";
      document.body.appendChild(liveRegion);
    }
  }

  setupReducedMotion() {
    // Respect user's motion preferences
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Disable animations for users who prefer reduced motion
      const style = document.createElement("style");
      style.textContent = `
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      `;
      document.head.appendChild(style);
    }
  }

  announceToScreenReader(message) {
    const liveRegion = document.querySelector("#live-region");
    if (liveRegion) {
      liveRegion.textContent = message;
      setTimeout(() => {
        liveRegion.textContent = "";
      }, 1000);
    }
  }
}

// ===== ANALYTICS & TRACKING =====
class Analytics {
  constructor() {
    this.events = [];
    this.init();
  }

  init() {
    this.trackUserInteractions();
    this.trackScrollDepth();
    this.trackTimeOnSite();
  }

  trackUserInteractions() {
    // Track button clicks
    document.querySelectorAll(".btn, .filter-btn").forEach((button) => {
      button.addEventListener("click", () => {
        this.trackEvent("button_click", {
          button_text: button.textContent.trim(),
          section: this.getCurrentSection(),
        });
      });
    });

    // Track project views
    document.querySelectorAll(".project-card").forEach((card) => {
      card.addEventListener("click", () => {
        const title = card.querySelector(".project-title")?.textContent;
        this.trackEvent("project_view", {
          project_title: title,
          project_category: card.getAttribute("data-category"),
        });
      });
    });

    // Track contact form submissions
    const contactForm = document.querySelector("#contactForm");
    if (contactForm) {
      contactForm.addEventListener("submit", () => {
        this.trackEvent("contact_form_submit", {
          timestamp: new Date().toISOString(),
        });
      });
    }
  }

  trackScrollDepth() {
    let maxScrollDepth = 0;
    let scrollCheckpoints = [25, 50, 75, 90, 100];
    let checkpointsReached = new Set();

    window.addEventListener("scrollThrottled", () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = Math.round((scrollTop / docHeight) * 100);

      if (scrollPercent > maxScrollDepth) {
        maxScrollDepth = scrollPercent;
      }

      scrollCheckpoints.forEach((checkpoint) => {
        if (
          scrollPercent >= checkpoint &&
          !checkpointsReached.has(checkpoint)
        ) {
          checkpointsReached.add(checkpoint);
          this.trackEvent("scroll_depth", {
            depth_percent: checkpoint,
            section: this.getCurrentSection(),
          });
        }
      });
    });
  }

  trackTimeOnSite() {
    const startTime = Date.now();

    // Track time when user leaves
    window.addEventListener("beforeunload", () => {
      const timeOnSite = Math.round((Date.now() - startTime) / 1000);
      this.trackEvent("time_on_site", {
        seconds: timeOnSite,
        max_scroll_depth: this.maxScrollDepth,
      });
    });
  }

  trackEvent(eventName, properties = {}) {
    const event = {
      name: eventName,
      properties: {
        ...properties,
        timestamp: new Date().toISOString(),
        user_agent: navigator.userAgent,
        viewport_width: window.innerWidth,
        viewport_height: window.innerHeight,
      },
    };

    this.events.push(event);

    // In a real implementation, you would send this to your analytics service
    console.log("Analytics Event:", event);
  }

  getCurrentSection() {
    const sections = document.querySelectorAll("section[id]");
    const scrollPosition = window.scrollY + 150;

    for (let section of sections) {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;

      if (
        scrollPosition >= sectionTop &&
        scrollPosition < sectionTop + sectionHeight
      ) {
        return section.getAttribute("id");
      }
    }

    return "unknown";
  }
}

// ===== UTILITY FUNCTIONS =====
class Utils {
  static debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        timeout = null;
        if (!immediate) func(...args);
      };
      const callNow = immediate && !timeout;
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
      if (callNow) func(...args);
    };
  }

  static throttle(func, limit) {
    let inThrottle;
    return function executedFunction(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }

  static getRandomFloat(min, max) {
    return Math.random() * (max - min) + min;
  }

  static getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  static formatDate(date) {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  }

  static copyToClipboard(text) {
    if (navigator.clipboard) {
      return navigator.clipboard.writeText(text);
    } else {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      return new Promise((resolve, reject) => {
        try {
          document.execCommand("copy");
          textArea.remove();
          resolve();
        } catch (err) {
          textArea.remove();
          reject(err);
        }
      });
    }
  }

  static isElementInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <=
        (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  }

  static smoothScrollTo(target, duration = 1000) {
    const startPosition = window.pageYOffset;
    const targetPosition = target.offsetTop - 100;
    const distance = targetPosition - startPosition;
    let startTime = null;

    function animation(currentTime) {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const run = ease(timeElapsed, startPosition, distance, duration);
      window.scrollTo(0, run);
      if (timeElapsed < duration) requestAnimationFrame(animation);
    }

    function ease(t, b, c, d) {
      t /= d / 2;
      if (t < 1) return (c / 2) * t * t + b;
      t--;
      return (-c / 2) * (t * (t - 2) - 1) + b;
    }

    requestAnimationFrame(animation);
  }
}

// ===== ERROR HANDLING =====
class ErrorHandler {
  constructor() {
    this.init();
  }

  init() {
    window.addEventListener("error", (event) => {
      this.handleError(event.error);
    });

    window.addEventListener("unhandledrejection", (event) => {
      this.handleError(event.reason);
    });
  }

  handleError(error) {
    console.error("Application Error:", error);

    // In a production environment, you might want to:
    // 1. Send error to logging service
    // 2. Show user-friendly error message
    // 3. Attempt to recover from the error

    this.logError(error);
  }

  logError(error) {
    const errorLog = {
      message: error.message || "Unknown error",
      stack: error.stack || "No stack trace",
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
    };

    // Send to logging service (replace with actual implementation)
    console.log("Error logged:", errorLog);
  }
}

// ===== MAIN APPLICATION CLASS =====
class PortfolioApp {
  constructor() {
    this.components = {};
    this.init();
  }

  init() {
    // Wait for DOM to be ready
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        this.initializeComponents()
      );
    } else {
      this.initializeComponents();
    }
  }

  initializeComponents() {
    try {
      // Initialize all components
      this.components.themeManager = new ThemeManager();
      this.components.navigationManager = new NavigationManager();
      this.components.scrollAnimations = new ScrollAnimations();
      this.components.projectFilter = new ProjectFilter();
      this.components.contactForm = new ContactForm();
      this.components.interactiveEffects = new InteractiveEffects();
      this.components.performanceOptimizer = new PerformanceOptimizer();
      this.components.accessibilityEnhancements =
        new AccessibilityEnhancements();
      this.components.analytics = new Analytics();
      this.components.errorHandler = new ErrorHandler();

      // Add loading complete class to body
      document.body.classList.add("loaded");

      // Trigger initial animations
      this.triggerInitialAnimations();

      console.log("Portfolio application initialized successfully");
    } catch (error) {
      console.error("Error initializing portfolio application:", error);
    }
  }

  triggerInitialAnimations() {
    // Trigger hero animations
    const heroElements = document.querySelectorAll(
      ".hero-title, .hero-subtitle, .hero-cta"
    );
    heroElements.forEach((element, index) => {
      setTimeout(() => {
        element.classList.add("animate");
      }, index * 200);
    });

    // Add entrance animations to visible elements
    setTimeout(() => {
      const visibleElements = document.querySelectorAll(".fade-up");
      visibleElements.forEach((element) => {
        if (Utils.isElementInViewport(element)) {
          element.classList.add("visible");
        }
      });
    }, 500);
  }

  // Public method to get component instances
  getComponent(name) {
    return this.components[name];
  }

  // Public method to reinitialize components (useful for dynamic content)
  reinitialize() {
    this.initializeComponents();
  }
}

// ===== INITIALIZE APPLICATION =====
// Create global instance
window.portfolioApp = new PortfolioApp();

// Export for module systems (if needed)
if (typeof module !== "undefined" && module.exports) {
  module.exports = PortfolioApp;
}

// Service Worker Registration (for PWA capabilities)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("SW registered: ", registration);
      })
      .catch((registrationError) => {
        console.log("SW registration failed: ", registrationError);
      });
  });
}
