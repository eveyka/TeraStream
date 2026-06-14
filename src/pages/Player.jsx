import React, { useEffect } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Player = () => {
  const { isLoggedIn, loginAsGuest } = useAuth();
  const [searchParams] = useSearchParams();
  const { id: pathId } = useParams();
  const navigate = useNavigate();

  const videoId = pathId || searchParams.get('id');

  useEffect(() => {
    // Automatically log in as guest if not logged in
    if (!isLoggedIn) {
      loginAsGuest();
    }
    if (videoId) {
      navigate(`/home?id=${videoId}`, { replace: true });
    } else {
      navigate('/home', { replace: true });
    }
  }, [videoId, isLoggedIn, loginAsGuest, navigate]);

  return null;
};

export default Player;
