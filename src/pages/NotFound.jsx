import { Result, Button } from "antd";
import { Link } from "react-router-dom";
import SEO from "../components/SEO";
import { routesMeta } from "../db/seo";
import "./NotFound.css";

const NotFound = () => {
  return (
    <div className="not-found-page">
      <SEO {...routesMeta.notFound} />
      <Result
        status="404"
        title="404"
        subTitle="¡Ups! La página que buscás no existe."
        extra={
          <Link to="/">
            <Button type="primary" size="large" className="back-home-button">
              Volver al inicio
            </Button>
          </Link>
        }
      />
    </div>
  );
};

export default NotFound;
