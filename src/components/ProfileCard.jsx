import React from 'react';
import '../style/App.css';

export default function ProfileCard({ name = 'Student Name', role = 'Student' }) {
  return (
    <div className="profile-card">
      <div className="avatar" aria-hidden>
        {name.charAt(0)}
      </div>
      <div className="profile-info">
        <div className="profile-name">{name}</div>
        <div className="profile-role">{role}</div>
      </div>
    </div>
  );
}
