import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../Webstyles/createstyle.css';
import '../Webstyles/bootstrapError_style.css';
import { csrfFetch } from '../Security/csrf.js';
import config from '../Auth_section/config'; // Adjust the path as needed

function CreateStudent() {

  
/* darkmode state */
  const [darkMode] = useState(() => localStorage.getItem("darkModeState") === "enabled");
  const [isError, setIsError] = useState(false);
  const [touched, setTouched] = useState(false);


  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [addressError, setAddressError] = useState('');

  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const closeBtnRef = useRef(null);

  const navigate = useNavigate();

  useEffect(() => {
  document.body.classList.toggle("dark-mode-body", darkMode);
  document.body.classList.toggle("dark-mode", darkMode);
}, [darkMode]);

  useEffect(() => {
      if (closeBtnRef.current) {
          closeBtnRef.current.style.setProperty('filter', 'none', 'important');
      }
  }, [successMessage]);

  const handleCloseError = (errorType) => {
    if (errorType === 'name') {
      setNameError('');
    } else if (errorType === 'email') {
      setEmailError('');
    } else if (errorType === 'phone') {
      setPhoneError('');
    } else if (errorType === 'address') {
      setAddressError('');
    }
  };

  const handleOperationError = (message) => {
    setErrorMessage(message);

    setTimeout(() => setErrorMessage(''), 1000);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    let isValid = true;
    setNameError('');
    setEmailError('');
    setPhoneError('');
    setAddressError('');


    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;



    const phoneRegex = /^\d{10}$/;


    if (name.trim() === '') {
      setNameError('Name is required');
      isValid = false;
    }

    if (email.trim() === '') {
      setEmailError('Email is required');
      isValid = false;
    } else if (!emailRegex.test(email.trim())) {
      setEmailError('Invalid email format');
      isValid = false;
    }

    if (phone.trim() === '') {
      setPhoneError('Phone is required');
      isValid = false;
    } else if (!phoneRegex.test(phone.trim())) {
      setPhoneError('Phone number must be 10 digits');
      isValid = false;
    }

    if (address.trim() === '') {
      setAddressError('Address is required');
      isValid = false;
    }

    if (isValid) {
      try {
        console.log('Sending data to API:', { name, email, phone, address }); // Log the data being sent

        const response = await csrfFetch(`${config.API_URL}/students`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({ 
            name, 
            email, 
            phone, 
            address 
          }),
        });

        console.log('Response:', response);

        if (!response.ok) {
          const errorData = await response.json();
          console.error('Error response:', errorData);
          if (response.status === 409) {
            handleOperationError('The data already exists');
          } else {
            setErrorMessage(errorData.error || 'Failed to create student');
          }
        } else {
          const data = await response.json();
          setSuccessMessage(data.message);

          setTimeout(() => {
            setSuccessMessage('');
          }, 1000);

          setName('');
          setEmail('');
          setPhone('');
          setAddress('');
        }
      } catch (error) {
        console.error('Fetch error:', error);
        setErrorMessage('Error: ' + error.message);
      }
    }
  };

  return (
    <div className={`container_listud my-5 ${darkMode ? "dark-mode" : ""}`} style={{
         backgroundColor: darkMode ? "#121212" : "#ffffff",
         color: darkMode ? "#f5f5f5" : "#000000"}}>
      {successMessage && (
        <div className="row mb-3">
          <div className="col-sm-6">
            <div className="alert alert-success alert-dismissible fade show " role="alert">
              <strong>{successMessage}</strong>
              <button ref={closeBtnRef} type="button" className="btn-close" style={{ filter: 'none' }} data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
          </div>
        </div>
      )}





      {errorMessage && (
        <div className="alert alert-danger" role="alert">
          {errorMessage}
        </div>
      )}





      <h2 className='fw-bold'>New Student</h2>
      <form onSubmit={handleSubmit}>


      <div className="float-field">
          <input
              type="text"
              id="classname"
              placeholder=" "
              className={`form-control ${isError ? 'is-invalid' : ''}`}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setIsError(false);
                if (e.target.value.trim()) {
                  setTouched(false);
                }
              }}
              onBlur={() => {
                if (!name.trim()) {
                  setTouched(true);
                  setIsError(true);
                }
              }}
            />
            {/* Display error message if the field is empty and touched */}
            <label htmlFor="classname">Name</label>
            {touched && !name.trim() && (
              <div className="invalid-feedback">Name cannot be empty</div>
            )}
          </div>
        





        {nameError && (
          <div className="alert alert-danger alert-dismissible fade show p-1 small " role="alert">
            <strong>{nameError}</strong>
            <button type="button" className="btn-close p-2 small" data-bs-dismiss="alert" aria-label="Close " onClick={() => handleCloseError('name')}></button>
          </div>
        )}





      <div className="float-field">
          <input
              type="text"
              id="classname"
              placeholder=" "
              className={`form-control ${isError ? 'is-invalid' : ''}`}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setIsError(false);
                if (e.target.value.trim()) {
                  setTouched(false);
                }
              }}
              onBlur={() => {
                if (!email.trim()) {
                  setTouched(true);
                  setIsError(true);
                }
              }}
            />
            {/* Display error message for empty or invalid email */}
            <label htmlFor="classname">Email</label>
            {touched && !email.trim() && (
              <div className="invalid-feedback">Email cannot be empty</div>
            )}
        </div>





        {emailError && (
          <div className="alert alert-danger alert-dismissible fade show  p-1 small" role="alert">
            <strong>{emailError}</strong>
            <button type="button" className="btn-close p-2 small" data-bs-dismiss="alert" aria-label="Close" onClick={() => handleCloseError('email')}></button>
          </div>
        )}





      <div className="float-field">
          <input
              type="text"
              id="classname"
              placeholder=" "
              className={`form-control ${isError ? 'is-invalid' : ''}`} // Add 'is-invalid' dynamically
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setIsError(false);
                if (e.target.value.trim()) {
                  setTouched(false);
                }
              }}
              onBlur={() => {
                if (!phone.trim()) {
                  setTouched(true);
                  setIsError(true);
                }
              }}
            />
            {/* Display error message for empty or invalid email */}
            <label htmlFor="classname">Phone</label>
            {touched && !phone.trim() && (
              <div className="invalid-feedback">Phone cannot be empty</div>
            )}
          </div>
       





        {phoneError && (
          <div className="alert alert-danger alert-dismissible fade show  p-1 small" role="alert">
            <strong>{phoneError}</strong>
            <button type="button" className="btn-close p-2 small" data-bs-dismiss="alert" aria-label="Close" onClick={() => handleCloseError('phone')}></button>
          </div>
        )}





      <div className="float-field">
          <input
              type="text"
              id="classname"
              placeholder=" "
              className={`form-control ${isError ? 'is-invalid' : ''}`}
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                setIsError(false);
                if (e.target.value.trim()) {
                  setTouched(false);
                }
              }}
              onBlur={() => {
                if (!address.trim()) {
                  setTouched(true);
                  setIsError(true);
                }
              }}
            />
            {/* Display error message for empty or invalid email */}
            <label htmlFor="classname">Address</label>
            {touched && !address.trim() && (
              <div className="invalid-feedback">Address cannot be empty</div>
            )}
          </div>
        





        {addressError && (
          <div className="alert alert-danger alert-dismissible fade show  p-1 small" role="alert">
            <strong>{addressError}</strong>
            <button type="button" className="btn-close p-2 small" data-bs-dismiss="alert" aria-label="Close" onClick={() => handleCloseError('address')}></button>
          </div>
        )}





        <div className="col-auto">
          <button type="submit" className="btn btn-primary mb-3">
            Submit
          </button>
        </div>
        <div className="col-auto">
          <button
            type="button"
            className="btn btn-secondary d-flex justify-content-center align-items-center"
            onClick={() => navigate('/Student_lists/ListStud')}
          >
            Back
          </button>
        </div>

      </form>
    </div>
  );
}

export default CreateStudent;
