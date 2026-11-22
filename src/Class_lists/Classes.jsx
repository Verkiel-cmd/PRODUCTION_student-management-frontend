import { Link, useNavigate } from 'react-router-dom';
import React, { useEffect, useState, useRef } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Button } from 'react-bootstrap';
import '../Webstyles/main_side.css';
import '../Webstyles/bootstrapError_style.css';
import { csrfFetch } from '../Security/csrf.js';
import config from '../Auth_section/config'; // Adjust the path as needed
import usePullToRefresh from '../Hooks/Refreshpull';
import useAuth from '../Hooks/UseAuth';
import DeleteClassModel from './DeleteClassModel';



function Classes() {

    const { isAdmin } = useAuth();

    const [notifs, setnotifs] = useState([]);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    
    const [lastSeen, setLastSeen] = useState(() => Number(localStorage.getItem('notifLastSeen')) || 0);
    const unreadCount = notifs.filter(n => new Date(n.createdAt).getTime() > lastSeen).length;

    const [classes, setClasses] = useState([]);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isSidebarExpanded, setIsSidebarExpanded] = useState(() => localStorage.getItem("sidebarState") === "expanded");
    const [isAuthDropdownOpen, setIsAuthDropdownOpen] = useState(() => localStorage.getItem("authDropdownState") === "expanded");
    const [isMultiDropdownOpen, setIsMultiDropdownOpen] = useState(() => localStorage.getItem("multiDropdownState") === "expanded");
    const [editingId, setEditingId] = useState(null);
    const [loggedInUser, setLoggedInUser] = useState(null); // Store logged-in user details
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const closeBtnRef = useRef(null);
    /* darkmode state - UNUSED/USED-VARIABLE RECYCLED */
    const [darkMode, setDarkMode] = useState(() => localStorage.getItem("darkModeState") === "enabled");

    
    /*darkmode*/
    //const [showSettings, setShowSettings] = useState(false);
    //const toggleSettings = () => setShowSettings(!showSettings);
    /*UNUSED/USED-VARIABLE_ RECYCLE——————————————————————————————————*/
    // eslint-disable-next-line no-unused-vars
    const toggleDark = () => {
  setDarkMode((prev) => {
    const next = !prev;
    localStorage.setItem("darkModeState", next ? "enabled" : "disabled");
    document.documentElement.classList.toggle("dark-mode-body", darkMode);
    document.documentElement.classList.toggle("dark-mode", darkMode);
    document.body.classList.toggle("dark-mode-body", next);
    document.body.classList.toggle("dark-mode", next);
    return next;
  });
};

useEffect(() => {
    document.documentElement.classList.toggle("dark-mode-body", darkMode);
    document.documentElement.classList.toggle("dark-mode", darkMode);
    document.body.classList.toggle("dark-mode-body", darkMode);
    document.body.classList.toggle("dark-mode", darkMode);
}, [darkMode]);


useEffect(() => {
    if (closeBtnRef.current) {
        closeBtnRef.current.style.setProperty('filter', 'none', 'important');
    }
}, [successMessage]);

    

    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            // Send request to backend to destroy session
            await fetch(`${config.API_URL}/logout`, {
                method: 'POST',
                credentials: 'include' // Ensures cookies/sessions are sent
            });

            // Clear frontend storage
            sessionStorage.clear();

            // Redirect to login page
            navigate('/Auth_section/Frontlog');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const toggleSidebar = () => {
        setIsSidebarExpanded((prev) => {
            const newState = !prev;
            localStorage.setItem("sidebarState", newState ? "expanded" : "collapsed");
            return newState;
        });
    };

    const toggleProfileDropdown = () => {
        setIsProfileDropdownOpen(!isProfileDropdownOpen);
    };

    const handleAuthDropdownClick = () => {
        setIsAuthDropdownOpen(prev => {
            const newState = !prev;
            localStorage.setItem("authDropdownState", newState ? "expanded" : "collapsed");


            if (isMultiDropdownOpen) {
                setIsMultiDropdownOpen(false);
                localStorage.setItem("multiDropdownState", "collapsed");
            }

            return newState;
        });
    };


    const handleMultiDropdownClick = () => {
        setIsMultiDropdownOpen(prev => {
            const newState = !prev;
            localStorage.setItem("multiDropdownState", newState ? "expanded" : "collapsed");


            if (isAuthDropdownOpen) {
                setIsAuthDropdownOpen(false);
                localStorage.setItem("authDropdownState", "collapsed");
            }

            return newState;
        });
    };

    const toggleNotifDropdown = () => {
    setIsNotifOpen(prev => !prev);
    setIsProfileDropdownOpen(false);

    // ADD: opening the bell marks everything as seen
    const newest = Math.max(0, ...notifs.map(n => new Date(n.createdAt).getTime()));
    localStorage.setItem('notifLastSeen', String(newest));
    setLastSeen(newest);
    };

    // ADD: click a notification -> close the menu and go to its page
    const handleNotifClick = (n) => {
    setIsNotifOpen(false);
    navigate(n.type === 'class' ? '/Class_lists/Classes' : '/Student_lists/ListStud');
    };



    //Class function
    const [classname, setClassname] = useState('');
    const [touched, setTouched] = useState(false);
    const [isError, setIsError] = useState(false);

    const [classteacher, setClassteacher] = useState('');
    const [studentlimit, setStudentlimit] = useState('');

    const [classnameError, setClassnameError] = useState('');
    const [classteacherError, setClassteacherError] = useState('');
    const [studentlimitError, setStudentlimitError] = useState('');
    const [currentDeletingId, setCurrentDeletingId] = useState(null);

    const resetForm = () => {
        setClassname('');
        setClassteacher('');
        setStudentlimit('');
        setClassnameError('');
        setClassteacherError('');
        setStudentlimitError('');
    };

    const handleCloseError = (errorType) => {
        if (errorType === 'classname') {
            setClassnameError('');
        } else if (errorType === 'classteacher') {
            setClassteacherError('');
        } else if (errorType === 'studentlimit') {
            setStudentlimitError('');
        }
    };




    const fetchClasses = async () => {
        try {
            console.log('Fetching classes...');
            const response = await csrfFetch(`${config.API_URL}/get-classes`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            });

            console.log('Response status:', response.status);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.details || 'Failed to fetch classes');
            }

            const data = await response.json();
            console.log('Fetched classes:', data);
            setClasses(data);
        } catch (error) {
            console.error('Error in fetchClasses:', error);
            setErrorMessage('Error fetching classes: ' + error.message);
        }
    };

   //FETCH FOR SPINNERS
     const { pulling, refreshing } = usePullToRefresh(fetchClasses);

    useEffect(() => {
        console.log('Component mounted, fetching classes...');
        fetchClasses();
    }, []);
    
    //FETCH FOR SPINNERS

    //useEffect(() => {
        //console.log('Component mounted, fetching classes...');
        //fetchClasses();
    //}, []);

   


    const handleOperationSuccess = (message) => {
        setSuccessMessage(message);

        setTimeout(() => setSuccessMessage(''), 1000);
    };

    const handleOperationError = (message) => {
        setErrorMessage(message);

        setTimeout(() => setErrorMessage(''), 1000);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();



        let isValid = true;
        setClassnameError('');
        setClassteacherError('');
        setStudentlimitError('');

        if (classname.trim() === '') {
            setClassnameError('Class name is required');
            isValid = false;
        }
        if (classteacher.trim() === '') {
            setClassteacherError('Class teacher is required');
            isValid = false;
        }
        if (studentlimit.trim() === '') {
            setStudentlimitError('Student limit is required');
            isValid = false;

        } else {

            const parsedStudentLimit = Number(studentlimit);
            if (isNaN(parsedStudentLimit)) {
                setStudentlimitError('Student limit must be a number');
                isValid = false;
            } else if (parsedStudentLimit < 1 || parsedStudentLimit > 1000) {
                setStudentlimitError('Student limit must be a number between 1 and 1000');
                isValid = false;
            }
        }

        if (isValid) {
            const classData = {
                classname,
                classteacher,
                studentlimit: Number(studentlimit),
            };



            try {

                const url = editingId
                    ? `/edit-class/${editingId}`
                    : `/add-class`;
                const method = editingId ? 'PUT' : 'POST';

                console.log('Sending class data:', classData);

                const response = await csrfFetch(url, {
                    method: method,
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(classData),
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    console.error('Error response:', errorData);

                    if (response.status === 409) {
                        handleOperationError('The data already exists');
                    } else {
                        setErrorMessage(errorData.error || 'Failed to save class');
                    }

                    return;
                }
                const data = await response.json();
                console.log('Success response:', data);


                if (editingId) {
                    setClasses((prevClasses) =>
                        prevClasses.map((cls) =>
                            cls.classid === editingId ? { ...cls, ...data.updatedClass } : cls
                        )
                    );
                    handleOperationSuccess('Class updated successfully!');
                } else {
                    setClasses((prevClasses) => [
                        ...prevClasses,
                        {
                            classid: data.updatedClass.id,
                            classname: data.updatedClass.classname,
                            classteacher: data.updatedClass.classteacher,
                            studentlimit: data.updatedClass.studentlimit,
                        },
                    ]);
                    handleOperationSuccess('Class created successfully!');
                }

                resetForm();
                setEditingId(null);
            } catch (error) {
                console.error('Error in handleSubmit:', error);
                setErrorMessage('Error: ' + error.message);
            }
        }
    };







    const handleEdit = (id) => {
        try {
            const classToEdit = classes.find(c => c?.classid === id);

            if (!classToEdit) {
                throw new Error('Class not found');
            }


            setClassname(classToEdit?.classname || '');
            setClassteacher(classToEdit?.classteacher || '');
            setStudentlimit((classToEdit?.studentlimit || 0).toString());


            setEditingId(id);
            setErrorMessage('');
        } catch (error) {
            console.error('Error in handleEdit:', error);
            setErrorMessage('Error preparing to edit class: ' + error.message);
        }
    };


    const handleDeleteClick = (id) => {
        setCurrentDeletingId(id);
        //PREMATURE CLOSE
        //setShowDeleteModal(false);
        setShowDeleteModal(true);
    };



    const handleClose = () => {
        setShowDeleteModal(false);
        setCurrentDeletingId(null);
    };




    /*
      Note: deletion is handled via `handleDeleteClick` -> `confirmDelete` using
      the React state `showDeleteModal` and `confirmDelete`. The old
      `handleDelete` function was unused and caused a lint error, so it's removed.
    */


    const handleDelete = async () => {
        const id = currentDeletingId;

        if (!id) {
            console.error('Invalid class ID');
            setErrorMessage('Invalid class ID');
            return;
        }

        try {
            console.log('Deleting class:', id);
            const response = await csrfFetch(`/delete-class/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to delete class');
            }

            const data = await response.json();
            console.log('Delete success response:', data);


            setClasses((prevClasses) =>
                prevClasses.filter((cls) => cls.classid !== id)
            );

            //Modal transtion off after clicking delete or performed it
            handleClose();
            
        } catch (error) {
            console.error('Error in handleDelete:', error);
            setErrorMessage('Error while deleting class: ' + error.message);
        }
    };

    // Fetch user details
  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        // First check localStorage
        const userStr = localStorage.getItem('user');
        if (userStr) {
          try {
            const userData = JSON.parse(userStr);
            if (userData && typeof userData === 'object') {
              setLoggedInUser(userData);
              return;
            }
          } catch (e) {
            console.error('Error parsing stored user data:', e);
            localStorage.removeItem('user');
          }
        }

        // If no valid user in localStorage, try API
        const res = await fetch(`${config.API_URL}/api/user-details`, { 
          credentials: 'include',
          headers: {
            'Cache-Control': 'no-cache'
          }
        });

        if (!res.ok) {
          throw new Error('Failed to fetch user details');
        }

        const data = await res.json();
        if (data.user) {
          setLoggedInUser(data.user);
          localStorage.setItem('user', JSON.stringify(data.user));
        } else {
          throw new Error('No user data in response');
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
        setLoggedInUser(null);
        localStorage.removeItem('user');
        navigate('/Frontlog', { replace: true });
      }
    };

    fetchUserDetails();
  }, [navigate]); // Add navigate to dependencies




//api fetch for record notifs using configs
useEffect(() => {

let active = true;
  
async function loadNotifications() {
  try {
    const res = await fetch(`${config.API_URL}/notification`, { 
        credentials: 'include' 
    });

    const data = await res.json();
     if (active) {
      setnotifs(data.data || []);
    }
  } catch (e) {
    if (active) {
      console.error('Failed to load notifications:', e);
    }
  }
}

loadNotifications();
const timer = window.setInterval(loadNotifications, 1000);

return () => {
  active = false;
  window.clearInterval(timer);
};
}, []);



    return (
                <div className={`wrapper ${isSidebarExpanded ? "expanded" : ""} ${darkMode ? "dark-mode" : ""}`}>
                    <aside id="sidebar" className={isSidebarExpanded ? "expand" : ""}>
                        
                    <div className="sidebar-top"> {/* NEW container — non-scrollable */}
                    <div className="d-flex">
                    <button id="toggle-btn" type="button" onClick={toggleSidebar}>
                        <i className="lni lni-grid-alt"></i>
                    </button>
                    <div className="sidebar-logo">
                        <a href="#">Veracity</a>
                    </div>
                    </div>
                </div>{/* NEW container — non-scrollable */}

                <ul className="sidebar-nav">
       
                 <li className="sidebar-item" data-tooltip={!isSidebarExpanded ? "Dashboard" : ""} >
                   <Link to="/dashboard_section/Dashboard" className="sidebar-link">
                     <i className="lni lni-users"></i>
                     <span>Dashboard</span>
                   </Link>
                 </li>
       
                 <li className="sidebar-item" data-tooltip={!isSidebarExpanded ? "Classes" : ""}>
                   <Link to="/Class_lists/Classes" className="sidebar-link">
                     <i className="lni lni-layout"></i>
                     <span>Classes</span>
                   </Link>
                 </li>

                {/* ──────────────── ADMIN HERE ──────────────── */}
                    {isAdmin && (
                    <>
                        <li className="sidebar-item" data-tooltip={!isSidebarExpanded ? "Invite Admin" : ""}>
                        <Link to="/Admin_section/InviteAdmin" className="sidebar-link">
                            <i className="bx bx-user-plus"></i>
                            <span>Invite Admin</span>
                        </Link>
                        </li>
                        <li className="sidebar-item" data-tooltip={!isSidebarExpanded ? "Admin Panel" : ""}>
                        <Link to="/Admin_section/SuperAdminPanel" className="sidebar-link">
                            <i className="lni lni-shield"></i>
                            <span>Admin Panel</span>
                        </Link>
                        </li>
                    </>
                    )}
                {/* ───────────────────────────────────────────── */}

       
                 <li className="sidebar-item" data-tooltip={!isSidebarExpanded ? "Lists" : ""}>
                   <Link to="/Student_lists/ListStud" className="sidebar-link">
                     <i className="lni lni-agenda"></i>
                     <span>Lists</span>
                   </Link>
                 </li>
       
                 <li className="sidebar-item" data-tooltip={!isSidebarExpanded ? "Auth" : ""}>
                   <a href="#" className="sidebar-link has-dropdown" onClick={handleAuthDropdownClick}>
                     <i className="lni lni-protection"></i>
                     <span>Auth</span>
                     {isSidebarExpanded && (
                       <i className={`lni lni-chevron-${isAuthDropdownOpen ? 'up' : 'down'}`} style={{ fontSize: '0.75rem', marginLeft: '-3rem' }}></i>
                     )}
                   </a>
                   <ul className={`sidebar-dropdown list-unstyled ${isAuthDropdownOpen ? 'show' : ''}`}>
                     <li className="sidebar-item">
                       <a href="#" className="sidebar-link">Login</a>
                     </li>
                     <li className="sidebar-item">
                       <a href="#" className="sidebar-link">Register</a>
                     </li>
                   </ul>
                 </li>
       
                 <li className="sidebar-item" data-tooltip={!isSidebarExpanded ? "Multi" : ""}>
                   <a href="#" className="sidebar-link has-dropdown" onClick={handleMultiDropdownClick}>
                     <i className="lni lni-layout"></i>
                     <span>Multi</span>
                     {isSidebarExpanded && (
                       <i className={`lni lni-chevron-${isMultiDropdownOpen ? 'up' : 'down'}`} style={{ fontSize: '0.75rem', marginLeft: '-3rem' }}></i>
                     )}
                   </a>
                   <ul className={`sidebar-dropdown list-unstyled ${isMultiDropdownOpen ? 'show' : ''}`}>
                     <li className="sidebar-item">
                       <a href="#" className="sidebar-link">Link 1</a>
                     </li>
                     <li className="sidebar-item">
                       <a href="#" className="sidebar-link">Link 2</a>
                     </li>
                   </ul>
                 </li>
       
       
                 <li className="sidebar-item" data-tooltip={!isSidebarExpanded ? "Notification" : ""}>
                   <a href="/Notification/Notification" className="sidebar-link">
                     <i className="lni lni-popup"></i>
                     <span>Notification</span>
                   </a>
                 </li>
       
                 <li className="sidebar-item" data-tooltip={!isSidebarExpanded ? "Settings" : ""}>
                   <a href="#" className="sidebar-link">
                     <i className="lni lni-cog"></i>
                     <span>Settings</span>
                   </a>
                 </li>
               </ul>
       
       
             </aside>

             <div className="TOP" style={{
                   backgroundColor: darkMode ? '#0a0a0a' : 'white'
            }}>
        <div className="text-center">
          <div className="top-bar">
            <h1 className="title"  style={{
                color: darkMode ? '#ffffff' : 'white'
              }}>UNIVERSITY VERACITY</h1>
          </div>
    
                    

        <div className="position-fixed top-0 end-0 mt-2 me-3 d-flex align-items-start gap-2 notif-row" style={{ zIndex: 3100 }}>

    


        {/* SAME AS ListStud: one position-fixed div, no extra row around it */}
        <div className="position-fixed top-0 end-0 mt-2 me-3 notif-top" style={{ zIndex: 3100 }}>

        {/* ADD 1: BELL BUTTON. Goes first, so it sits left of the profile button */}
            {/* BELL: plain CSS classes only */}
            <button type="button" className="notif-bell" onClick={toggleNotifDropdown} aria-label="Notifications">
            <i className="lni lni-popup"></i>
           {/* CHANGED: was notifs.length. Now only unread ones count, and it hides at 0 */}
            {unreadCount > 0 && (
            <span className="notif-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
            )}
            
            </button>
        {/* END ADD 1 */}

          {/* Profile Button */}
          <button
            className="profile-btn d-flex justify-between align-items-center px-3 py-2 rounded shadow-lg bg-white text-dark border border-gray-300"
            onClick={toggleProfileDropdown}
          >
            <span
              className="username-badge fw-semibold text-dark bg-white px-2 py-0.5 rounded-lg"
              style={{
                 marginRight: '8px',
                 maxWidth: '140px',
                 display: 'inline-block',
                 overflow: 'hidden',
                 textOverflow: 'ellipsis',
                 whiteSpace: 'nowrap',
               }}
          >
             {loggedInUser?.username || "Guest"}
          </span>
          <div className= "profile-link">
            <i className={`lni lni-chevron-${isProfileDropdownOpen ? "up" : "down"} fs-5`}></i>
            </div>
          </button>
          

         
          {/* Dropdown Menu */}
          {isProfileDropdownOpen && (
            <ul
              className="profile-dropdown dropdown-menu show position-absolute end-0 mt-2 bg-white shadow-lg rounded border border-gray-300"
              style={{ zIndex: 3100 }}
            >

             <li>
           <button
               //onClick={toggleSettings}
               onClick={() => navigate('/Settings_section/Settings')}
               className="dropdown-item px-3 py-2 text-dark w-100 fs-6 text-start"
            >
                 Settings
             </button>
            </li>

              <li>
                <button
                  href="/"
                  className="dropdown-item px-3 py-2 w-100 fs-6 text-start text-dark"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </li>
            </ul>
          )}
        </div>


         {/* ADD 2: NOTIFICATION DROPDOWN. It is position: fixed in CSS, so it doesn't affect the layout */}
          {isNotifOpen && (
            <div className="notif-menu">
              <div className="notif-menu-title">Notifications</div>
              {notifs.length === 0 && <div className="notif-menu-item">No notifications yet.</div>}
              {notifs.map((n, i) => (

                // CHANGED: was a plain <div>. Now a <button> so it's clickable and keyboard accessible
                <button
                    key={i}
                    type="button"
                    className="notif-menu-item notif-menu-click"
                    onClick={() => handleNotifClick(n)}
                >
                    <strong>{n.message}</strong>
                    <small>{new Date(n.createdAt).toLocaleString()}</small>
                </button>
                ))}
                </div>
          )}
          {/* END ADD 2 */}

        </div>
        {/* the profile div closes HERE, before the list */}
        


                    <div className="container_class">

                        {/*REFRESHER — right after list_table opens */}
                        {(pulling || refreshing) && (
                            <div className="pull-refresh">
                            <div className="spinner"></div>
                            <span className="pull-text">
                                {refreshing ? 'Refreshing...' : 'Pull to refresh'}
                            </span>
                            </div>
                        )}

                        {/* Success Message */}
                        {successMessage && (
                            <div className="row mb-3">
                                <div className="col-sm-6">
                                    <div className="alert alert-success alert-dismissible fade show text-start" role="alert">
                                        <strong>{successMessage}</strong>
                                        <button ref={closeBtnRef} type="button" className="btn-close" style={{ filter: 'none' }} data-bs-dismiss="alert" aria-label="Close"></button>
                                    </div>
                                </div>
                            </div>
                        )}


                        {/* Error Message */}
                        {errorMessage && (
                            <div className="alert alert-danger text-start" role="alert">
                                {errorMessage}
                            </div>
                        )}



                     {isAdmin && (
                              <>
                          <h2 className="fw-bold text-start mb-4" >Add Class</h2>
                        <form onSubmit={handleSubmit}>
                
                                <div className="float-field">
                                    <input
                                        type="text"
                                        id="classname"
                                        placeholder=" "
                                        className={`form-control ${isError ? 'is-invalid' : ''}`}
                                        value={classname}
                                        onChange={(e) => {
                                            setClassname(e.target.value);
                                            setIsError(false); 
                                            
                                            if (e.target.value.trim()) {
                                                setTouched(false);
                                            }
                                        }}
                                        onBlur={() => {
                                            // Mark as touched when input loses focus
                                            if (!classname.trim()) {
                                                setTouched(true);
                                                setIsError(true);
                                            }
                                        }}
                                    />
                                     <label htmlFor="classname">Class Name</label>
                                    {touched && !classname.trim() && (
                                        <div className="invalid-feedback">
                                            Class name cannot be empty
                                        </div>
                                    )}
                                </div>
                           





                            {classnameError && (
                                <div className="alert alert-danger alert-dismissible fade show text-start  p-1 small" role="alert">
                                    <strong>{classnameError}</strong>
                                    <button
                                        type="button"
                                        className="btn-close p-2 small"
                                        data-bs-dismiss="alert"
                                        aria-label="Close"
                                        onClick={() => handleCloseError('classname')}
                                    ></button>
                                </div>
                            )}





                            
                                


                                <div className="float-field">
                                    <input
                                        type="text"
                                        id="classname"
                                        placeholder=" "
                                        className={`form-control ${isError ? 'is-invalid' : ''}`} // Dynamically add 'is-invalid'
                                        value={classteacher}
                                        onChange={(e) => {
                                            setClassteacher(e.target.value);
                                            setIsError(false); // Clear error when typing
                                            if (e.target.value.trim()) {
                                                setTouched(false); // Reset touched only if input is not empty
                                            }
                                        }}
                                        onBlur={() => {
                                            if (!classteacher.trim()) {
                                                setTouched(true); // Mark as touched on blur
                                                setIsError(true); // Trigger error for empty input
                                            }
                                        }}
                                    />
                                    {/* Show the error message if field is empty and touched */}
                                     <label htmlFor="classname">Class teacher</label>
                                    {touched && !classteacher.trim() && (
                                        <div className="invalid-feedback">Class Teacher cannot be empty</div>
                                    )}
                                </div>
                       





                            {classteacherError && (
                                <div className="alert alert-danger alert-dismissible fade show text-start  p-1 small" role="alert">
                                    <strong>{classteacherError}</strong>
                                    <button
                                        type="button"
                                        className="btn-close p-2 small"
                                        data-bs-dismiss="alert"
                                        aria-label="Close"
                                        onClick={() => handleCloseError('classteacher')}
                                    ></button>
                                </div>
                            )}





                                
                                    <div className="float-field">
                                    <input
                                        type="text"
                                        id="classname"
                                        placeholder=" "
                                        className={`form-control ${isError ? 'is-invalid' : ''}`} // Dynamically add 'is-invalid'
                                        value={studentlimit}
                                        onChange={(e) => {
                                            setStudentlimit(e.target.value);
                                            setIsError(false); // Clear error when typing
                                            if (e.target.value.trim()) {
                                                setTouched(false); // Reset touched only if input is not empty
                                            }
                                        }}
                                        onBlur={() => {
                                            if (!studentlimit.trim()) {
                                                setTouched(true); // Mark as touched on blur
                                                setIsError(true); // Trigger error for empty input
                                            }
                                        }}
                                    />
                                    {/* Show the error message if field is empty and touched */}
                                     <label htmlFor="classname">Class limit</label>
                                    {touched && !studentlimit.trim() && (
                                        <div className="invalid-feedback">Student Limit cannot be empty</div>
                                    )}
                                </div>





                            {studentlimitError && (
                                <div className="alert alert-danger alert-dismissible fade show text-start  p-1 small" role="alert">
                                    <strong>{studentlimitError}</strong>
                                    <button
                                        type="button"
                                        className="btn-close p-2 small"
                                        data-bs-dismiss="alert"
                                        aria-label="Close"
                                        onClick={() => handleCloseError('studentlimit')}
                                    ></button>
                                </div>
                            )}

                            <div className="d-flex ">
                                <button type="submit" className="btn btn-primary">
                                    Submit
                                </button>

                            </div>
                        </form>
                        </>
                     )}
                    </div>
                </div>

                {/* Class List Table */}
                <div className="class_list" 
                        style={{ 
                        background: darkMode ? '#1a1a1a' : 'white', }}>

                        <h5 className="text-start " 
                        style={{ 
                            paddingTop: '10px', 
                            color: darkMode ? '#ffffff' : 'black',
                            paddingBottom: '1rem', 
                            }}>Class List</h5>
                                    
                                <div className="table-responsive" 
                        style=
                        {{ maxHeight: '700px',
                            overflowY: 'auto',
                            borderRadius: '10px',
                            borderBottomLeftRadius: '10px',
                            borderBottomRightRadius: '10px',
                            borderTopRightRadius: '10px',   }}>
                        










                    {/*TABEL MAIN HEAD ADJUSTMENT INSIDE CLASS LIST*/}
                    <table className="table" style={{
                           color: darkMode ? '#ffffff' : '#000000',  // Apply dark mode to table text
                           backgroundColor: darkMode ? '#1a1a1a' : 'white'
                 }}> 
                        <thead>
                            <tr>
                                <th >Class ID</th>
                                <th >Class Name</th>
                                <th >Class Teacher</th>
                                <th >Student Limit</th>
                                {isAdmin && <th>Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {classes.length > 0 ? (
                                classes.map((cls) => (
                                    <tr key={cls.classid}>
                                        <td className="cell-id"      data-label="Class ID">{cls.classid}</td>
                                        <td className="cell-name"    data-label="Class Name">{cls.classname}</td>
                                        <td className="cell-teacher" data-label="Class Teacher">{cls.classteacher}</td>
                                        <td className="cell-limit"   data-label="Student Limit">{cls.studentlimit}</td>
                                        {isAdmin && (
                                             <td className="cell-actions" data-label="Actions">
                                                <div className="d-flex align-items-center gap-2">
                                                <Button variant="primary" size="sm" onClick={() => handleEdit(cls.classid)}>Update</Button>
                                                <Button variant="danger" size="sm" onClick={() => handleDeleteClick(cls.classid)}>Delete</Button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', color: 'red' }}>
                                        No matching records found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Delete Confirmation Modal */}
                    <DeleteClassModel
                    show={showDeleteModal}
                    handleClose={handleClose}
                    handleDelete={handleDelete}
                    classId={currentDeletingId}
                    darkMode={darkMode}
                    />

                </div>
            </div>
            <div className="doggy">
                <h1>scroll_test</h1>
            </div>
        </div>
  </div>
  );
}

export default Classes;