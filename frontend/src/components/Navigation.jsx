
import { NavLink } from "react-router-dom";

function Navigation() {
    return (
        <nav className="navigation">
            <div className="navigation-content">
                <NavLink to="/" end>
                    Notícias
                </NavLink>

                <NavLink to="/eventos">
                    Eventos
                </NavLink>
            </div>
        </nav>
    );
}

export default Navigation;
