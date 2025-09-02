import React, { useState, useRef, useEffect } from 'react';
import { Send, Download, Lightbulb, Bot, User, Loader2 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Chat = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: `Hello! I'm your AI business analyst. I can help you find company information, industry insights, and more. Try asking me something like:\n\n- "Show me the top 10 finance companies"\n- "What are the latest healthcare companies?"\n- "Tell me about Apple's market position"\n- "Find recruitment companies in the US"`,
      timestamp: new Date(),
      companies: [],
      suggestions: []
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentCompanies, setCurrentCompanies] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post('/api/chat/chat', {
        message: inputMessage
      });

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.data.response,
        timestamp: new Date(),
        companies: response.data.companies || [],
        suggestions: response.data.suggestions || []
      };

      setMessages(prev => [...prev, botMessage]);
      setCurrentCompanies(response.data.companies || []);
      
      if (response.data.companies && response.data.companies.length > 0) {
        toast.success(`Found ${response.data.companies.length} companies!`);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: 'Sorry, I encountered an error. Please try again or check your connection.',
        timestamp: new Date(),
        companies: [],
        suggestions: []
      };
      setMessages(prev => [...prev, errorMessage]);
      toast.error('Failed to get response');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
  };

  const handleDownload = async (format = 'csv') => {
    if (!currentCompanies || currentCompanies.length === 0) {
      toast.error('No companies to download');
      return;
    }

    try {
      const response = await axios.post(`/api/download/${format}`, {
        companies: currentCompanies,
        filename: `companies_${format}_${new Date().toISOString().split('T')[0]}`
      }, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `companies_${format}_${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`${format.toUpperCase()} file downloaded successfully!`);
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Failed to download file');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">AI Business Analyst Chat</h1>
        <p className="text-gray-600">
          Ask me about companies, industries, market trends, or any business-related questions.
        </p>
      </div>

      {/* Chat Interface */}
      <div className="bg-white rounded-lg shadow-lg border border-gray-200">
        {/* Messages */}
        <div className="h-96 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex items-start space-x-3 max-w-3xl ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  message.type === 'user' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-700'
                }`}>
                  {message.type === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`rounded-lg p-4 ${
                  message.type === 'user' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-900'
                }`}>
                  <div className="whitespace-pre-wrap">{message.content}</div>
                  
                  {/* Company Results */}
                  {message.companies && message.companies.length > 0 && (
                    <div className="mt-4 space-y-3">
                      <h4 className="font-semibold">Found Companies:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {message.companies.map((company, index) => (
                          <div key={index} className="bg-white bg-opacity-20 rounded p-3 text-sm">
                            <div className="font-medium">{company.name}</div>
                            {company.industry && <div className="text-xs opacity-80">{company.industry}</div>}
                            {company.revenue && <div className="text-xs opacity-80">Revenue: {company.revenue}</div>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suggestions */}
                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="mt-4">
                      <h4 className="font-semibold mb-2">Suggestions:</h4>
                      <div className="flex flex-wrap gap-2">
                        {message.suggestions.map((suggestion, index) => (
                          <button
                            key={index}
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full px-3 py-1 text-sm transition-colors"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4 text-gray-700" />
                </div>
                <div className="bg-gray-100 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-gray-600">Thinking...</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex space-x-3">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about companies, industries, or business topics..."
              className="flex-1 input-field resize-none"
              rows="2"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !inputMessage.trim()}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed px-6"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Download Section */}
      {currentCompanies && currentCompanies.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Download Results ({currentCompanies.length} companies)
            </h3>
            <Lightbulb className="w-5 h-5 text-yellow-500" />
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleDownload('csv')}
              className="btn-success inline-flex items-center"
            >
              <Download className="w-4 h-4 mr-2" />
              CSV
            </button>
            <button
              onClick={() => handleDownload('json')}
              className="btn-secondary inline-flex items-center"
            >
              <Download className="w-4 h-4 mr-2" />
              JSON
            </button>
            <button
              onClick={() => handleDownload('excel')}
              className="btn-primary inline-flex items-center"
            >
              <Download className="w-4 h-4 mr-2" />
              Excel
            </button>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 Chat Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <strong>Industry Queries:</strong>
            <ul className="list-disc list-inside mt-1 space-y-1">
              <li>"Top 10 finance companies"</li>
              <li>"Healthcare startups in 2024"</li>
              <li>"Technology companies by revenue"</li>
            </ul>
          </div>
          <div>
            <strong>Company Queries:</strong>
            <ul className="list-disc list-inside mt-1 space-y-1">
              <li>"Tell me about Apple"</li>
              <li>"JPMorgan financial data"</li>
              <li>"Tesla market position"</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
