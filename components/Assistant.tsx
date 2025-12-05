import React, { useState } from 'react';
import { parseBookingIntent } from '../services/geminiService';
import { Dock, AIProposedBooking } from '../types';
import { Sparkles, Send, Loader2, CalendarPlus } from 'lucide-react';
import setHours from 'date-fns/setHours';
import setMinutes from 'date-fns/setMinutes';
import parseISO from 'date-fns/parseISO';

interface AssistantProps {
  docks: Dock[];
  onProposeBooking: (proposal: AIProposedBooking) => void;
}

const Assistant: React.FC<AssistantProps> = ({ docks, onProposeBooking }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const proposal = await parseBookingIntent(input, docks, new Date());
      if (proposal) {
        onProposeBooking(proposal);
        setInput('');
        setIsOpen(false);
      } else {
        setError("I couldn't understand that request. Try format: 'Book Dock 1 for DHL on Friday at 2pm'");
      }
    } catch (err) {
      setError("Something went wrong with the AI service.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 w-80 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden animate-fade-in-up">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex items-center justify-between">
            <h3 className="text-white font-medium flex items-center gap-2">
              <Sparkles size={16} /> Scheduler AI
            </h3>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white text-xs"
            >
              Close
            </button>
          </div>
          
          <div className="p-4 bg-gray-50 h-64 overflow-y-auto">
             <div className="text-sm text-gray-600 mb-4 bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                Hi! I can help you schedule deliveries. Try saying:
                <br/>
                <span className="italic text-indigo-600">"Schedule a 2 hour delivery for FedEx at Dock 3 next Monday at 10am"</span>
             </div>
             {error && (
               <div className="text-xs text-red-600 bg-red-50 p-2 rounded mb-2">
                 {error}
               </div>
             )}
          </div>

          <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-gray-100 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your request..."
              className="flex-1 text-sm border-none focus:ring-0 focus:outline-none bg-transparent"
              disabled={isLoading}
            />
            <button 
              type="submit" 
              disabled={isLoading}
              className="p-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`group flex items-center gap-2 px-5 py-3 rounded-full shadow-lg transition-all duration-300 ${
          isOpen ? 'bg-indigo-700 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
        }`}
      >
        <Sparkles size={20} className={isLoading ? "animate-pulse" : ""} />
        <span className="font-medium">AI Assistant</span>
      </button>
    </div>
  );
};

export default Assistant;