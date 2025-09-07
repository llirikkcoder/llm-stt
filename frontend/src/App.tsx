import { useState } from 'react';
import AudioRecorder from './components/AudioRecorder';
import TranslationDisplay from './components/TranslationDisplay';
import './App.css';

export interface TranslationResult {
  originalText: string;
  translatedText: string;
}

function App() {
  const [translation, setTranslation] = useState<TranslationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAudioRecorded = async (audioBlob: Blob) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const response = await fetch('http://localhost:5000/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setTranslation(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process audio');
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Speech to Spanish Translator</h1>
        <p>Record your speech in Russian and see it translated to Spanish</p>
      </header>
      
      <main>
        <AudioRecorder onAudioRecorded={handleAudioRecorded} isProcessing={isLoading} />
        
        {error && (
          <div className="error-message">
            Error: {error}
          </div>
        )}
        
        {isLoading && (
          <div className="loading">
            Processing your audio...
          </div>
        )}
        
        {translation && !isLoading && (
          <TranslationDisplay translation={translation} />
        )}
      </main>
    </div>
  );
}

export default App
