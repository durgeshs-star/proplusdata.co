import React, { useState } from "react";
import "./CareerForm.css";

export default function CareerForm({ position }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    position: position || '',
    experience: '',
    coverLetter: '',
    resume: null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error' | null
  const [errors, setErrors] = useState({});
  const [wordCount, setWordCount] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Limit phone number to 10 digits only
    let processedValue = value;
    if (name === 'phone') {
      // Remove all non-digit characters
      processedValue = value.replace(/\D/g, '');
      // Limit to 10 digits
      processedValue = processedValue.slice(0, 10);
    }

    // Handle cover letter word count
    if (name === 'coverLetter') {
      const words = value.trim() ? value.trim().split(/\s+/).length : 0;
      setWordCount(words);
    }

    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateEmail = (email) => {
    // Check if email contains @ symbol
    if (!email.includes('@')) {
      return false;
    }

    // Check if there's something before @
    const atIndex = email.indexOf('@');
    if (atIndex === 0) {
      return false;
    }

    // Check if there's something after @
    if (atIndex === email.length - 1) {
      return false;
    }

    // Check if there's a domain extension after @
    const domainPart = email.substring(atIndex + 1);
    if (!domainPart.includes('.')) {
      return false;
    }

    // Check if there's something after the dot
    const dotIndex = domainPart.indexOf('.');
    if (dotIndex === domainPart.length - 1) {
      return false;
    }

    // Final regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone) => {
    // Remove all non-digit characters for validation
    const digitsOnly = phone.replace(/\D/g, '');
    // Check if it's exactly 10 digits
    return digitsOnly.length === 10;
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Phone number must be exactly 10 digits';
    }

    if (!formData.position.trim()) {
      newErrors.position = 'Position is required';
    }

    if (!formData.experience.trim()) {
      newErrors.experience = 'Years of experience is required';
    } else if (parseFloat(formData.experience) < 0) {
      newErrors.experience = 'Years of experience must be 0 or greater';
    }

    if (!formData.coverLetter.trim()) {
      newErrors.coverLetter = 'Cover letter is required';
    } else if (wordCount > 250) {
      newErrors.coverLetter = 'Cover letter must be 250 words or less';
    }

    if (!formData.resume) {
      newErrors.resume = 'Resume is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        alert('Please upload a PDF or Word document');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      setFormData(prev => ({
        ...prev,
        resume: file
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('fullName', formData.fullName);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('position', formData.position);
      formDataToSend.append('experience', formData.experience);
      formDataToSend.append('coverLetter', formData.coverLetter);

      if (formData.resume) {
        formDataToSend.append('resume', formData.resume);
      }

      const response = await fetch('/api/career-submit.php', {
        method: 'POST',
        body: formDataToSend
      });

      const result = await response.json().catch(() => null);

      if (response.ok && result?.success) {
        setSubmitStatus('success');
        // Reset form
        setFormData({
          fullName: '',
          email: '',
          phone: '',
          position: position || '',
          experience: '',
          coverLetter: '',
          resume: null
        });
      } else {
        setSubmitStatus('error');
        alert(result?.message || 'Failed to submit application');
      }
    } catch (error) {
      setSubmitStatus('error');
      console.error('Error submitting form:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ppd-career-form-container">
      <h2 className="ppd-career-form-title">Apply <span>Now</span></h2>

      {submitStatus === 'success' ? (
        <div className="ppd-career-form-success">
          <div className="ppd-career-form-success-icon">✓</div>
          <h3>Application Submitted Successfully!</h3>
          <p>Thank you for your interest. We will review your application and get back to you soon.</p>
          <button
            className="ppd-career-form-reset"
            onClick={() => setSubmitStatus(null)}
          >
            Submit Another Application
          </button>
        </div>
      ) : (
        <form className="ppd-career-form" onSubmit={handleSubmit}>
          <div className="ppd-career-form-group">
            <label htmlFor="fullName">Full Name *</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              className={errors.fullName ? 'ppd-career-form-input-error' : ''}
              placeholder="Enter your full name"
            />
            {errors.fullName && <span className="ppd-career-form-error">{errors.fullName}</span>}
          </div>

          <div className="ppd-career-form-group">
            <label htmlFor="email">Email address *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className={errors.email ? 'ppd-career-form-input-error' : ''}
              placeholder="Enter your email address"
            />
            {errors.email && <span className="ppd-career-form-error">{errors.email}</span>}
          </div>

          <div className="ppd-career-form-group">
            <label htmlFor="phone">Phone number *</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              maxLength={10}
              className={errors.phone ? 'ppd-career-form-input-error' : ''}
              placeholder="Enter your phone number"
            />
            {errors.phone && <span className="ppd-career-form-error">{errors.phone}</span>}
          </div>

          <div className="ppd-career-form-group">
            <label htmlFor="position">Position *</label>
            <input
              type="text"
              id="position"
              name="position"
              value={formData.position}
              onChange={handleChange}
              required
              placeholder="Position you're applying for"
              readOnly
            />
          </div>

          <div className="ppd-career-form-group">
            <label htmlFor="experience">Years of Experience *</label>
            <input
              type="number"
              id="experience"
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              required
              min="0"
              step="0.5"
              className={errors.experience ? 'ppd-career-form-input-error' : ''}
              placeholder="e.g., 2-3 years"
            />
            {errors.experience && <span className="ppd-career-form-error">{errors.experience}</span>}
          </div>

          <div className="ppd-career-form-group">
            <label htmlFor="coverLetter">Cover Letter * <span className="ppd-career-form-wordcount">({wordCount}/250 words)</span></label>
            <textarea
              id="coverLetter"
              name="coverLetter"
              value={formData.coverLetter}
              onChange={handleChange}
              required
              rows="4"
              className={errors.coverLetter ? 'ppd-career-form-input-error' : ''}
              placeholder="Tell us why you're a great fit for this role..."
            />
            {errors.coverLetter && <span className="ppd-career-form-error">{errors.coverLetter}</span>}
          </div>

          <div className="ppd-career-form-group">
            <label htmlFor="resume">Resume (PDF/Word, Max 5MB) *</label>
            <div className="ppd-career-form-file">
              <input
                type="file"
                id="resume"
                name="resume"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx"
                required
              />
              {formData.resume && (
                <div className="ppd-career-form-file-info">
                  <span className="ppd-career-form-file-name">{formData.resume.name}</span>
                  <span className="ppd-career-form-file-size">
                    {(formData.resume.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="ppd-career-form-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Apply'}
          </button>
        </form>
      )}
    </div>
  );
}
