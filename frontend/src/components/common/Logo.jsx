import React from 'react'
import { Link } from 'react-router-dom'

function Logo() {
  return (
    <Link className="navbar-brand fw-bold text-primary" to="/dashboard">
        GBG 
    </Link>
  );
}

export default Logo