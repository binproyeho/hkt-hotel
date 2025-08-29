'use client';

import { useConversation } from '@elevenlabs/react';
import { useCallback, useState, useEffect } from 'react';

export default function Conversation() {
  const [rotation, setRotation] = useState(0);
  const [pulseIntensity, setPulseIntensity] = useState(0);
  const [audioWave, setAudioWave] = useState(0);
  const [audioLevels, setAudioLevels] = useState<number[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [screenWidth, setScreenWidth] = useState(1024); // Default desktop width
  
  const conversation = useConversation({
    onConnect: () => console.log('Connected'),
    onDisconnect: () => console.log('Disconnected'),
    onMessage: (message) => console.log('Message:', message),
    onError: (error) => console.error('Error:', error),
  });

  // Handle client-side only logic
  useEffect(() => {
    setIsClient(true);
    setScreenWidth(window.innerWidth);
    setAudioLevels(Array.from({length: 20}, () => Math.random() * 0.8 + 0.2));
    
    const handleResize = () => {
      setScreenWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Smooth continuous rotation - không bao giờ reset về 0
  useEffect(() => {
    if (!isClient) return;
    
    const interval = setInterval(() => {
      setRotation(prev => prev + (conversation.status === 'connected' ? 2 : 1));
    }, conversation.status === 'connected' ? 50 : 80);
    return () => clearInterval(interval);
  }, [conversation.status, isClient]);

  // Audio wave animation when speaking
  useEffect(() => {
    if (!isClient) return;
    
    if (conversation.isSpeaking) {
      const interval = setInterval(() => {
        setAudioWave(prev => (prev + 8) % 360);
        setPulseIntensity(Math.sin(Date.now() * 0.005) * 0.5 + 0.5);
        // Animate audio levels
        setAudioLevels(prev => prev.map(() => Math.random() * 0.8 + 0.2));
      }, 100);
      return () => clearInterval(interval);
    } else if (conversation.status === 'connected') {
      // Gentle breathing animation when listening
      const interval = setInterval(() => {
        setPulseIntensity(Math.sin(Date.now() * 0.002) * 0.3 + 0.3);
        setAudioLevels(prev => prev.map(() => Math.random() * 0.3 + 0.1));
      }, 200);
      return () => clearInterval(interval);
    } else {
      setPulseIntensity(0);
      setAudioLevels(Array.from({length: 20}, () => Math.random() * 0.8 + 0.2));
    }
  }, [conversation.isSpeaking, conversation.status, isClient]);

  const getSignedUrl = async (): Promise<string> => {
    const response = await fetch("/api/get-signed-url");
    if (!response.ok) {
      throw new Error(`Failed to get signed url: ${response.statusText}`);
    }
    const { signedUrl } = await response.json();
    return signedUrl;
  };

  const startConversation = useCallback(async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      const signedUrl = await getSignedUrl();
      await conversation.startSession({
        signedUrl,
      });
    } catch (error) {
      console.error('Failed to start conversation:', error);
    }
  }, [conversation]);

  const stopConversation = useCallback(async () => {
    await conversation.endSession();
  }, [conversation]);

  const isConnected = conversation.status === 'connected';

  // Don't render until client-side
  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex flex-col items-center justify-center p-4">
        <div className="text-white text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Animated Background Grid */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, rgba(59, 130, 246, 0.3) 0%, transparent 50%),
                           radial-gradient(circle at 75% 75%, rgba(96, 165, 250, 0.3) 0%, transparent 50%)`
        }}></div>
      </div>

      {/* Floating particles - Responsive sizes */}
      <div className="absolute top-4 left-4 sm:top-8 sm:left-8 w-1.5 sm:w-2 h-1.5 sm:h-2 bg-blue-400 rounded-full opacity-70 animate-pulse"></div>
      <div className="absolute bottom-8 left-8 sm:bottom-12 sm:left-12 w-1 sm:w-1.5 h-1 sm:h-1.5 bg-sky-400 rounded-full opacity-60 animate-ping"></div>
      <div className="absolute top-8 right-8 sm:top-12 sm:right-12 w-1 sm:w-1.5 h-1 sm:h-1.5 bg-blue-500 rounded-full opacity-50 animate-pulse"></div>
      <div className="absolute bottom-4 right-4 sm:bottom-8 sm:right-8 w-1.5 sm:w-2 h-1.5 sm:h-2 bg-indigo-400 rounded-full opacity-60 animate-ping"></div>
      
      {/* Main Content Container */}
      <div className="flex flex-col items-center justify-center space-y-6 sm:space-y-8 z-10 w-full max-w-4xl mx-auto px-4">
        
        {/* Header - Responsive text */}
        <div className="text-center px-2">
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 to-sky-400 bg-clip-text text-transparent leading-tight">
            AI Voice Assistant
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm md:text-base lg:text-lg">Advanced Conversational AI Technology</p>
        </div>

        {/* Main Circle Container - Fully responsive */}
        <div className="relative flex items-center justify-center w-full">
          
          {/* Outer glow ring for speaking animation - Responsive */}
          {(conversation.isSpeaking || conversation.status === 'connected') && (
            <div 
              className="absolute w-80 h-80 sm:w-88 sm:h-88 md:w-[26rem] md:h-[26rem] lg:w-[28.5rem] lg:h-[28.5rem] xl:w-[30.5rem] xl:h-[30.5rem] rounded-full"
              style={{
                background: `radial-gradient(circle, rgba(96, 165, 250, ${0.2 + pulseIntensity * 0.3}) 0%, transparent 70%)`,
                transform: `scale(${1 + pulseIntensity * 0.05})`
              }}
            ></div>
          )}

          {/* Main Gradient Ring - Fully responsive */}
          <div 
            className="relative w-72 h-72 sm:w-80 sm:h-80 md:w-88 md:h-88 lg:w-[26rem] lg:h-[26rem] xl:w-[27.5rem] xl:h-[27.5rem] rounded-full transition-all duration-300"
            style={{
              background: isConnected 
                ? `conic-gradient(from ${rotation}deg, 
                    #1E40AF 0deg,
                    #3B82F6 20deg, 
                    #0EA5E9 40deg,
                    #06B6D4 60deg,
                    #60A5FA 80deg,
                    #3B82F6 100deg,
                    #1E40AF 120deg,
                    #0EA5E9 140deg,
                    #06B6D4 160deg,
                    #60A5FA 180deg,
                    #3B82F6 200deg,
                    #1E40AF 220deg,
                    #0EA5E9 240deg,
                    #06B6D4 260deg,
                    #60A5FA 280deg,
                    #3B82F6 300deg,
                    #1E40AF 320deg,
                    #0EA5E9 340deg,
                    #1E40AF 360deg)`
                : `conic-gradient(from ${rotation}deg, 
                    rgba(30, 41, 59, 0.9) 0deg,
                    rgba(51, 65, 85, 0.8) 60deg, 
                    rgba(71, 85, 105, 0.7) 120deg,
                    rgba(51, 65, 85, 0.8) 180deg,
                    rgba(30, 41, 59, 0.9) 240deg,
                    rgba(51, 65, 85, 0.8) 300deg,
                    rgba(30, 41, 59, 0.9) 360deg)`,
              filter: conversation.isSpeaking ? `brightness(${1.2 + pulseIntensity * 0.3})` : 'brightness(1)',
              boxShadow: isConnected 
                ? `0 0 40px rgba(96, 165, 250, ${0.3 + pulseIntensity * 0.3}), 0 0 80px rgba(147, 197, 253, 0.15)`
                : '0 0 20px rgba(0, 0, 0, 0.3)',
              border: isConnected ? '2px solid rgba(96, 165, 250, 0.4)' : '2px solid rgba(51, 65, 85, 0.5)'
            }}
          >
            {/* Inner circle */}
            <div className="absolute inset-2 bg-gradient-to-br from-slate-800/90 to-slate-900/90 rounded-full backdrop-blur-sm border border-slate-700/50"></div>
          </div>

          {/* Audio visualization bars - Responsive */}
          {isConnected && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="flex items-center justify-center gap-1 sm:gap-1.5 md:gap-2 h-22 sm:h-26 md:h-36 lg:h-40 xl:h-44">
                {audioLevels.slice(0, screenWidth < 640 ? 12 : 20).map((level, i) => (
                  <div
                    key={i}
                    className="bg-gradient-to-t from-blue-600 via-blue-400 to-sky-300 rounded-full transition-all duration-150"
                    style={{
                      width: screenWidth < 640 ? '3px' : '4px',
                      height: `${level * (screenWidth < 640 ? 66 : screenWidth < 768 ? 88 : screenWidth < 1024 ? 110 : 143)}px`,
                      opacity: 0.9,
                      transform: conversation.isSpeaking ? `scaleY(${0.8 + level * 0.8})` : 'scaleY(1)',
                      boxShadow: conversation.isSpeaking ? `0 0 8px rgba(96, 165, 250, ${0.3 + level * 0.4})` : 'none',
                      transformOrigin: 'center'
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Center Play Button - Fully responsive */}
          {!isConnected && (
            <button
              onClick={startConversation}
              disabled={conversation.status === 'connecting'}
              className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 group transition-all duration-700 ${
                conversation.status === 'connecting' ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-95'
              }`}
            >
              <div className="relative">
                {/* Outer ring with subtle animation - Responsive */}
                <div className="w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 lg:w-40 lg:h-40 xl:w-44 xl:h-44 rounded-full bg-gradient-to-br from-slate-700/30 to-slate-800/50 backdrop-blur-xl border border-slate-600/40 flex items-center justify-center group-hover:border-blue-400/50 transition-all duration-500">
                  
                  {/* Middle ring - Responsive */}
                  <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 xl:w-36 xl:h-36 rounded-full bg-gradient-to-br from-slate-800/80 to-slate-900/90 border border-slate-700/60 flex items-center justify-center group-hover:from-blue-900/40 group-hover:to-slate-900/90 group-hover:border-blue-500/40 transition-all duration-500">
                    
                    {/* Inner button core - Responsive */}
                    <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 xl:w-24 xl:h-24 rounded-full bg-gradient-to-br from-blue-600/90 to-blue-700/90 flex items-center justify-center shadow-2xl group-hover:from-blue-500/95 group-hover:to-blue-600/95 group-hover:shadow-blue-500/40 transition-all duration-500">
                      
                      {/* Play icon - Responsive */}
                      <div className="relative">
                        <svg className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 xl:w-10 xl:h-10 text-white ml-0.5 group-hover:scale-110 transition-transform duration-300" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5.14v14.72c0 .45.54.67.85.35l11.07-7.36c.25-.17.25-.53 0-.7L8.85 4.79c-.31-.32-.85-.1-.85.35z"/>
                        </svg>
                        
                        {/* Subtle inner glow */}
                        <div className="absolute inset-0 bg-white/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating orbital rings - Responsive */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-70 transition-opacity duration-700">
                  <div className="w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 lg:w-44 lg:h-44 xl:w-48 xl:h-48 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 border border-blue-400/30 rounded-full animate-spin" style={{animationDuration: '8s'}}></div>
                  <div className="w-40 h-40 sm:w-44 sm:h-44 md:w-48 md:h-48 lg:w-52 lg:h-52 xl:w-56 xl:h-56 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 border border-sky-400/20 rounded-full animate-spin" style={{animationDuration: '12s', animationDirection: 'reverse'}}></div>
                </div>

                {/* Subtle glow effects */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-blue-600/0 group-hover:from-blue-500/20 group-hover:to-blue-600/10 rounded-full blur-xl transition-all duration-700 -z-10"></div>
                <div className="absolute inset-2 bg-gradient-to-br from-blue-400/0 to-sky-500/0 group-hover:from-blue-400/30 group-hover:to-sky-500/20 rounded-full blur-lg transition-all duration-500 -z-10"></div>
              </div>
            </button>
          )}
        </div>

        {/* Control Button - Below the circle - Responsive */}
        <div className="flex justify-center w-full px-4">
          {!isConnected ? (
            <button
              onClick={startConversation}
              disabled={conversation.status === 'connecting'}
              className="group transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <div className="bg-gradient-to-r from-blue-500/20 to-sky-400/20 backdrop-blur-md rounded-lg px-6 py-3 sm:py-2 border border-blue-400/30 transition-all duration-300 group-hover:border-blue-400/50 group-hover:from-blue-500/30 group-hover:to-sky-400/30">
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 text-blue-400 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 1c-4.97 0-9 4.03-9 9v7c0 1.66 1.34 3 3 3h3v-8H5v-2c0-3.87 3.13-7 7-7s7 3.13 7 7v2h-4v8h3c1.66 0 3-1.34 3-3v-7c0-4.97-4.03-9-9-9z"/>
                  </svg>
                  <span className="text-white font-medium text-sm sm:text-base whitespace-nowrap">Start Session</span>
                </div>
              </div>
            </button>
          ) : (
            <button
              onClick={stopConversation}
              className="group transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <div className="bg-gradient-to-r from-red-500/20 to-red-400/20 backdrop-blur-md rounded-lg px-6 py-3 sm:py-2 border border-red-400/30 transition-all duration-300 group-hover:border-red-400/50 group-hover:from-red-500/30 group-hover:to-red-400/30">
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 6h12v12H6z"/>
                  </svg>
                  <span className="text-red-400 font-medium text-sm sm:text-base whitespace-nowrap">End Session</span>
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Status Display - Responsive */}
        <div className="text-center space-y-3 px-4 w-full max-w-lg">
          <div className="flex items-center justify-center gap-3">
            <div className={`w-3 h-3 rounded-full transition-all duration-300 flex-shrink-0 ${
              conversation.status === 'connected' 
                ? 'bg-green-400 animate-pulse' 
                : conversation.status === 'connecting'
                ? 'bg-yellow-400 animate-spin'
                : 'bg-gray-500'
            }`}></div>
            <p className="text-white text-sm sm:text-base font-medium text-center leading-tight">
              {conversation.status === 'connected' 
                ? (conversation.isSpeaking ? 'AI đang phản hồi...' : 'Tôi đang lắng nghe bạn nói...')
                : conversation.status === 'connecting'
                ? 'Establishing connection...'
                : 'Ready to connect'
              }</p>
          </div>
          
          {/* Technical Status - Responsive */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-slate-700 mx-auto inline-block">
            <p className="text-slate-300 text-xs">
              Status: <span className="text-blue-400 font-mono text-xs sm:text-sm">{conversation.status}</span>
            </p>
          </div>
        </div>

        {/* Footer - Responsive */}
        <div className="text-center mt-4 px-4">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="w-6 h-6 sm:w-7 sm:h-7 bg-gradient-to-r from-blue-600 to-blue-400 rounded-lg flex items-center justify-center shadow-lg flex-shrink-0">
              <span className="text-white font-bold text-xs sm:text-sm">H</span>
            </div>
            <p className="text-slate-300 text-base sm:text-lg font-semibold">
              HKT Solutions
            </p>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm">
            Advanced AI Technology Solutions
          </p>
        </div>
        
      </div>
    </div>
  );
}