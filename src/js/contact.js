// ======================================================
// Configuration
// ======================================================

let contactForm;
let formInputs = {};
let touched = {};
let isSubmitting = false;

// ======================================================
// DOM Elements Cache
// ======================================================

function cacheFormElements() {
  contactForm = document.querySelector('.contact-form__fields');

  formInputs = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    topic: document.getElementById('topic'),
    message: document.getElementById('message'),
  };

  touched = {
    name: false,
    email: false,
    topic: false,
    message: false,
  };
}

// ======================================================
// Validation Functions
// ======================================================

function validateField(fieldName, value) {
  switch (fieldName) {
  case 'name':
    return value.trim() === '' ? 'Name is required' : '';

  case 'email':
    if (value.trim() === '') return 'Email is required';
    if (!EMAIL_REGEX.test(value)) return 'Please enter a valid email address';
    return '';

  case 'topic':
    return value.trim() === '' ? 'Topic is required' : '';

  case 'message':
    return value.trim() === '' ? 'Message is required' : '';

  default:
    return '';
  }
}

function showError(fieldName, errorMessage) {
  const input = formInputs[fieldName];
  if (!input) return;

  // Remove any existing error message
  const existingError = input.parentElement.querySelector(
    '.contact-form__error'
  );
  if (existingError) {
    existingError.remove();
  }

  // Add error styling to input
  input.classList.add('contact-form__input--error');

  // Create and insert error message
  if (errorMessage) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'contact-form__error';
    errorDiv.textContent = errorMessage;
    input.parentElement.appendChild(errorDiv);
  }
}

function clearError(fieldName) {
  const input = formInputs[fieldName];
  if (!input) return;

  // Remove error styling
  input.classList.remove('contact-form__input--error');

  // Remove error message
  const errorDiv = input.parentElement.querySelector('.contact-form__error');
  if (errorDiv) {
    errorDiv.remove();
  }
}

function validateAllFields() {
  let isValid = true;
  const errors = {};

  Object.keys(formInputs).forEach((fieldName) => {
    const input = formInputs[fieldName];
    const error = validateField(fieldName, input.value);

    if (error) {
      errors[fieldName] = error;
      isValid = false;
    }
  });

  return { isValid, errors };
}

// ======================================================
// Real-time Validation Handlers
// ======================================================

function handleInputChange(e) {
  const fieldName = e.target.name;

  // Only validate if field has been touched
  if (touched[fieldName]) {
    const error = validateField(fieldName, e.target.value);

    if (error) {
      showError(fieldName, error);
    } else {
      clearError(fieldName);
    }
  }
}

function handleInputBlur(e) {
  const fieldName = e.target.name;
  touched[fieldName] = true;

  const error = validateField(fieldName, e.target.value);

  if (error) {
    showError(fieldName, error);
  } else {
    clearError(fieldName);
  }
}

// ======================================================
// Form Submission
// ======================================================

function showSuccessMessage() {
  const messagesContainer = document.getElementById('formMessages');

  if (!messagesContainer) {
    console.error('Messages container not found!');
    return;
  }

  // Remove any existing messages
  messagesContainer.innerHTML = '';

  // Create success message
  const messageDiv = document.createElement('div');
  messageDiv.className = 'form__message form__message--success';
  messageDiv.innerHTML = `
    <div class="form__message-content">
      <h3 class="form__message-title">Message sent successfully!</h3>
      <p class="form__message-text">Thank you for your feedback. We'll get back to you soon.</p>
    </div>
  `;

  messagesContainer.appendChild(messageDiv);

  // Scroll to message
  messageDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });

  // Remove message after 5 seconds
  setTimeout(() => {
    messageDiv.style.opacity = '0';
    setTimeout(() => messageDiv.remove(), 300);
  }, 5000);
}

function showErrorMessage() {
  const messagesContainer = document.getElementById('formMessages');

  if (!messagesContainer) {
    console.error('Messages container not found!');
    return;
  }

  // Remove any existing messages
  messagesContainer.innerHTML = '';

  // Create error message
  const messageDiv = document.createElement('div');
  messageDiv.className = 'form__message form__message--error';
  messageDiv.innerHTML = `
    <div class="form__message-content">
      <h3 class="form__message-title">Oops! Something went wrong.</h3>
      <p class="form__message-text">Please try again later or contact us directly.</p>
    </div>
  `;

  messagesContainer.appendChild(messageDiv);

  // Scroll to message
  messageDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });

  // Remove message after 5 seconds
  setTimeout(() => {
    messageDiv.style.opacity = '0';
    setTimeout(() => messageDiv.remove(), 300);
  }, 5000);
}

function setSubmitButtonState(loading) {
  const submitBtn = contactForm.querySelector('button[type="submit"]');
  if (!submitBtn) return;

  if (loading) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <span class="btn-spinner"></span>
      Sending...
    `;
  } else {
    submitBtn.disabled = false;
    submitBtn.textContent = 'SEND';
  }
}

async function handleFormSubmit(e) {
  e.preventDefault();

  if (isSubmitting) return;

  // Mark all fields as touched
  Object.keys(touched).forEach((key) => {
    touched[key] = true;
  });

  // Validate all fields
  const { isValid, errors } = validateAllFields();

  // Show all errors
  Object.keys(errors).forEach((fieldName) => {
    showError(fieldName, errors[fieldName]);
  });

  // Clear errors for valid fields
  Object.keys(formInputs).forEach((fieldName) => {
    if (!errors[fieldName]) {
      clearError(fieldName);
    }
  });

  if (!isValid) {
    // Scroll to first error
    const firstErrorField = Object.keys(errors)[0];
    if (firstErrorField && formInputs[firstErrorField]) {
      formInputs[firstErrorField].focus();
    }
    return;
  }

  // Simulate form submission
  isSubmitting = true;
  setSubmitButtonState(true);

  try {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Success
    showSuccessMessage();

    // Reset form
    contactForm.reset();

    // Clear all errors
    Object.keys(formInputs).forEach((fieldName) => {
      clearError(fieldName);
    });

    // Reset touched state
    Object.keys(touched).forEach((key) => {
      touched[key] = false;
    });
  } catch (error) {
    showErrorMessage();
  } finally {
    isSubmitting = false;
    setSubmitButtonState(false);
  }
}

// ======================================================
// Event Listeners Setup
// ======================================================

function setupEventListeners() {
  // Form submission
  contactForm.addEventListener('submit', handleFormSubmit);

  // Real-time validation on input
  Object.values(formInputs).forEach((input) => {
    input.addEventListener('input', handleInputChange);
    input.addEventListener('blur', handleInputBlur);
  });
}

// ======================================================
// Initialize
// ======================================================

function init() {
  cacheFormElements();

  if (contactForm) {
    setupEventListeners();
  }
}

document.addEventListener('DOMContentLoaded', init);
