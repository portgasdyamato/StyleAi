interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

export async function fetch_webpage(options: { urls: string[]; query: string }): Promise<string> {
  try {
    const fetchPromises = options.urls.map(async (url) => {
      try {
        const res = await fetch(url);
        const html = await res.text();
        
        // Basic HTML to text conversion
        const text = html
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
          .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        // Extract relevant content based on the query
        const sentences = text.split(/[.!?]+/);
        const relevantContent = sentences
          .filter(sentence => {
            const words = options.query.toLowerCase().split(' ');
            return words.some(word => 
              sentence.toLowerCase().includes(word) && 
              sentence.length > 30 && // Filter out very short sentences
              sentence.length < 500 // And very long ones
            );
          })
          .slice(0, 5) // Take only the first 5 relevant sentences
          .join('. ');

        return relevantContent;
      } catch (error) {
        console.error(`Error fetching ${url}:`, error);
        return '';
      }
    });

    const results = await Promise.all(fetchPromises);
    const validResults = results.filter(r => r.length > 0);

    if (validResults.length === 0) {
      throw new Error('No valid content found');
    }

    return validResults.join('\n\n');
  } catch (error) {
    console.error('Error fetching web content:', error);
    return '';
  }
}