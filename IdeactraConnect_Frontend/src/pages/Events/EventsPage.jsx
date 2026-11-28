import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Clock, ArrowLeft } from 'lucide-react'; 
import api from '../../services/api';
import { useApp } from '../../context/AppContext';

export default function EventsPage() {
    const navigate = useNavigate();
  const { isDark } = useApp();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events/');
        setEvents(response.data);
      } catch (err) {
        console.error('Failed to fetch events:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const pageBgClass = isDark ? 'bg-[#0b0f19]' : 'bg-slate-50';
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const textSubClass = isDark ? 'text-gray-400' : 'text-slate-500';

  return (
    <div className={`min-h-screen p-6 ${pageBgClass}`}>
      <div className="max-w-4xl mx-auto space-y-6">
        <button
          onClick={() => navigate('/')} 
          className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-blue-500 ${textSubClass}`}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Profile
        </button>
        
        {/* Header Section */}
        <div className={`p-6 rounded-[24px] border flex items-center gap-4 ${cardBgClass}`}>
          <div className="p-3 rounded-full bg-blue-500/10 text-blue-500">
            <Calendar className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Events</h1>
            <p className={`text-sm mt-1 ${textSubClass}`}>Discover and manage your upcoming events</p>
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className={`h-32 rounded-[24px] ${isDark ? 'bg-gray-800' : 'bg-slate-200'}`} />
            <div className={`h-32 rounded-[24px] ${isDark ? 'bg-gray-800' : 'bg-slate-200'}`} />
          </div>
        ) : events.length === 0 ? (
          <div className={`py-12 text-center rounded-[24px] border ${cardBgClass}`}>
            <p className={`text-base italic ${textSubClass}`}>No upcoming events found.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {events.map((event) => (
              <div key={event.id} className={`p-5 rounded-[24px] border shadow-sm ${cardBgClass}`}>
                <h2 className="text-xl font-semibold mb-2">{event.title}</h2>
                <p className={`text-sm mb-4 ${textSubClass}`}>{event.description}</p>
                
                <div className="flex items-center gap-4 text-sm font-medium">
                  <div className="flex items-center gap-1.5 text-blue-500">
                    <Clock className="w-4 h-4" />
                    <span>{new Date(event.date).toLocaleDateString()}</span>
                  </div>
                  {event.location && (
                    <div className={`flex items-center gap-1.5 ${textSubClass}`}>
                      <MapPin className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}