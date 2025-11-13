import { Link } from "react-router-dom";
import { Breadcrumb } from "antd";
import useBreadcrumbs from "use-react-router-breadcrumbs";

const BreadcrumbComponent = ({ categoryName, productName }) => {
    const routes = [
        { path: "/shop/:slug", breadcrumb: categoryName },
        { path: "/product/:slug", breadcrumb: productName },
        { path: "/shop", breadcrumb: "Shop" },
        { path: "/", breadcrumb: "Home" },
    ];

    const breadcrumbs = useBreadcrumbs(routes);

    return (
        <Breadcrumb className="pt-4 text-md">
            {breadcrumbs
                .filter(el => !el.match.route === false)
                .map(({ match, breadcrumb }, index, breadcrumbs) => (
                    <Breadcrumb.Item key={match.pathname}>
                        {index !== breadcrumbs.length - 1 ? (
                            <Link to={match.pathname}>{breadcrumb}</Link>
                        ) : (
                            <span className="text-gray-500">{breadcrumb}</span>
                        )}
                    </Breadcrumb.Item>
                ))}
        </Breadcrumb>
    );
};

export default BreadcrumbComponent;
