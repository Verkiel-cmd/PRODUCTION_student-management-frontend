import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { csrfFetch } from '../Security/csrf.js';

function DeleteStudent() {

  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      (async () => {
        try {
          const response = await csrfFetch(`/students/${id}`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          if (!response.ok) {
            throw new Error('Failed to delete student');
          }

          navigate('/Student_lists/ListStud');
        } catch (error) {
          console.error('Error:', error.message);
        }
      })();
    }
  }, [id, navigate]);

  return (
    <div>
      <h2>Deleting student...</h2>
    </div>
  );
}

export default DeleteStudent;