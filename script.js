document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // ============================================================
  //  ✅ FORMSPREE CONFIGURATION
  //  Submissions will be sent to: Yabesh782@gmail.com
  // ============================================================
  const FORMSPREE_ENDPOINT = "https://formspree.io/f/mdavqbjb";
  // ============================================================

  // --- Modal Logic (Survey) ---
  const surveyModal    = document.getElementById('survey-modal');
  const openSurveyBtns = document.querySelectorAll('.open-survey-btn');
  const closeSurveyBtn = document.getElementById('close-survey');
  const modalOverlay   = surveyModal.querySelector('.modal-overlay');

  const openModal  = () => { surveyModal.classList.add('active');    document.body.style.overflow = 'hidden'; };
  const closeModal = () => { surveyModal.classList.remove('active'); document.body.style.overflow = '';       };

  openSurveyBtns.forEach(btn => btn.addEventListener('click', openModal));
  closeSurveyBtn.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && surveyModal.classList.contains('active')) closeModal();
  });

  // --- Selection Group Label Styling ---
  document.querySelectorAll('.radio-group').forEach(container => {
    container.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach(input => {
      input.addEventListener('change', () => {
        if (input.type === 'radio') {
          container.querySelectorAll('.radio-label').forEach(label => {
            label.classList.toggle('selected', label.contains(input));
          });
        } else if (input.type === 'checkbox') {
          const label = input.closest('.radio-label');
          if (label) {
            label.classList.toggle('selected', input.checked);
          }
        }
      });
    });
  });

  // --- Spinner Style (injected once) ---
  if (!document.querySelector('#spinner-style')) {
    const style = document.createElement('style');
    style.id = 'spinner-style';
    style.innerHTML = `
      .spinner {
        display: inline-block; width: 1rem; height: 1rem;
        border: 2px solid rgba(255,255,255,0.3); border-radius: 50%;
        border-top-color: white; animation: spin 0.8s ease-in-out infinite;
        vertical-align: middle; margin-right: 0.5rem;
      }
      @keyframes spin { to { transform: rotate(360deg); } }
    `;
    document.head.appendChild(style);
  }

  // --- Toast Notification System ---
  const toastContainer = document.getElementById('toast-container');

  const showToast = (message, type = 'success') => {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const iconName = type === 'success' ? 'check-circle' : 'alert-circle';
    toast.innerHTML = `<i data-lucide="${iconName}"></i><span>${message}</span>`;
    toastContainer.appendChild(toast);
    if (typeof lucide !== 'undefined') lucide.createIcons();
    setTimeout(() => toast.classList.add('show'), 50);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 5000);
  };

  // --- Form Submission via Formspree ---
  const handleFormSubmit = async (e, formId) => {
    e.preventDefault();
    const form         = e.target;
    const submitBtn    = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner"></span> Sending...`;

    // Collect form data
    const formData   = new FormData(form);
    const formObject = {};
    formData.forEach((value, key) => {
      if (Object.prototype.hasOwnProperty.call(formObject, key)) {
        if (!Array.isArray(formObject[key])) {
          formObject[key] = [formObject[key]];
        }
        formObject[key].push(value);
      } else {
        formObject[key] = value;
      }
    });

    // Add a readable subject line for Formspree dashboard/email
    if (formId === 'waitlist') {
      formObject._subject = '🚀 New Waitlist Sign-up — AI Career Companion';
    } else {
      formObject._subject = '📋 New Survey Submission — AI Career Companion';
    }

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formObject)
      });

      const result = await response.json();

      if (response.ok) {
        showToast('Thank you! Your response has been submitted. ✅', 'success');
        if (formId === 'survey') closeModal();
        form.reset();
        form.querySelectorAll('.radio-label').forEach(l => l.classList.remove('selected'));
      } else {
        // Formspree returns errors array
        const errorMsg = result.errors
          ? result.errors.map(err => err.message).join(', ')
          : 'Something went wrong. Please try again.';
        showToast(errorMsg, 'error');
      }
    } catch (err) {
      console.error('Formspree error:', err);
      showToast('Network error. Please check your internet connection.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  };

  // Bind Submit Events
  const waitlistForm = document.getElementById('waitlist-form');
  const surveyForm   = document.getElementById('survey-form');

  if (waitlistForm) waitlistForm.addEventListener('submit', (e) => handleFormSubmit(e, 'waitlist'));
  if (surveyForm)   surveyForm.addEventListener('submit',   (e) => handleFormSubmit(e, 'survey'));
});
