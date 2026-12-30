import { useEffect } from 'react';

const DEFAULT_TITLE = 'Matis Chedru - Développeur & Portfolio BUT 2 Informatique';

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} - Matis Chedru` : DEFAULT_TITLE;
  }, [title]);
}
