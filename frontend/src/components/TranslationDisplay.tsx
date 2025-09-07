interface TranslationResult {
  originalText: string;
  translatedText: string;
}

interface TranslationDisplayProps {
  translation: TranslationResult;
}

const TranslationDisplay: React.FC<TranslationDisplayProps> = ({ translation }) => {
  return (
    <div className="translation-display">
      <div className="translation-section">
        <h3>Original (Russian):</h3>
        <div className="text-content original">
          {translation.originalText || <em>No transcription available</em>}
        </div>
      </div>
      
      <div className="arrow-down">↓</div>
      
      <div className="translation-section">
        <h3>Translation (Spanish):</h3>
        <div className="text-content translated">
          {translation.translatedText || <em>No translation available</em>}
        </div>
      </div>
    </div>
  );
};

export default TranslationDisplay;