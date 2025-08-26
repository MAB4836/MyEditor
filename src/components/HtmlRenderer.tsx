import DOMPurify from 'dompurify';

interface HtmlRendererProps {
  htmlContent: string;
  style?: React.CSSProperties;
}

const HtmlRenderer = ({ htmlContent, style = {} }: HtmlRendererProps) => {
  // Sanitize and render HTML content
  const renderHtml = () => {
    if (!htmlContent) return '';
    return DOMPurify.sanitize(htmlContent);
  };

  const defaultStyle = {
    border: '1px solid #ddd',
    padding: '1rem',
    borderRadius: '4px',
    backgroundColor: '#fff',
    minHeight: '200px',
    fontFamily: 'Arial, sans-serif',
    fontSize: '16px',
    lineHeight: '1.5',
    ...style
  };

  return (
    <div style={{ marginTop: '1rem' }}>
      <h3 style={{ marginBottom: '0.5rem', color: '#333' }}>Rendered Output:</h3>
      <div 
        style={defaultStyle}
        dangerouslySetInnerHTML={{ __html: renderHtml() }}
      />
    </div>
  );
};

export default HtmlRenderer;
