
import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();
  return (
    <div className="container">
      <h2>Select Your Role</h2>
      <button onClick={() => navigate('/admin')}>Admin</button>
      <button onClick={() => navigate('/librarian')}>Librarian</button>
      <button onClick={() => navigate('/member')}>Member</button>
    </div>
  );
}
