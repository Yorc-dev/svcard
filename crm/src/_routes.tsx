import React from 'react'

const Home = React.lazy(() => import('./pages/Home/Home'));
const Applications = React.lazy(() => import('./pages/Applications'));

const routes = [
  { path: '/', exact: true, name: 'Home', element: Home },
  { path: '/applications', exact: true, name: 'Applications', element: Applications },
];

export default routes;
