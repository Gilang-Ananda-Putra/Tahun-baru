import './styles/main.css';
import './styles/typography.css';
import './styles/responsive.css';
import { Application } from './core/application.js';

const application = new Application();
application.init();

if (import.meta.hot) {
  import.meta.hot.dispose(() => application.dispose());
}
