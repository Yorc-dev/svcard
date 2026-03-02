import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/configureStore';
import {NavLink} from "react-router-dom";
import { useGetMeQuery } from '../../store/auth/auth.api';

import {
  CCloseButton,
  CSidebar,
  CSidebarBrand,
  CSidebarFooter,
  CSidebarHeader,
  CSidebarToggler,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';

import { AppSidebarNav } from './AppSidebarNav';

import { logo } from '../../assets/brand/logo.js';
import { sygnet } from '../../assets/brand/sygnet.js';

// sidebar nav config
import coreUiNav from '../../_coreui.nav';
import navigation from '../../_nav';

import {setSidebarShow, setSidebarUnfoldable} from "../../store/global/global.slice.ts";
import { useTranslation } from 'react-i18next';

const AppSidebar = () => {
  const {t} = useTranslation();

  const dispatch = useDispatch();
  const unfoldable = useSelector((state: RootState) => state.global.sidebarUnfoldable);
  const sidebarShow = useSelector((state: RootState) => state.global.sidebarShow);

  const hasToken = Boolean(localStorage.getItem('svcard_token'));
  const { data: currentUser, isSuccess } = useGetMeQuery(undefined, {
    skip: !hasToken,
    refetchOnMountOrArgChange: true,
  });
  const rawRole = isSuccess ? (currentUser as any)?.role ?? (currentUser as any)?.user?.role : null;
  const normalizedRole = typeof rawRole === 'string' ? rawRole.toLowerCase() : null;
  const navigationFiltered = navigation.filter((item) => {
    if (!item?.roles || !Array.isArray(item.roles)) {
      return true;
    }
    return Boolean(normalizedRole) && item.roles.some((role) => role === normalizedRole);
  });
  const navigationTranslate = navigationFiltered.map(item => ({...item, name: t(`nav.${item.name}`)}));

  return (
    <CSidebar
      className="border-end"
      colorScheme="dark"
      position="fixed"
      unfoldable={unfoldable}
      visible={sidebarShow}
      onVisibleChange={(visible) => {
        dispatch(setSidebarShow(visible))
      }}
    >
      <CSidebarHeader className="border-bottom">
        <CSidebarBrand to="/" as={NavLink}>
          <CIcon customClassName="sidebar-brand-full" icon={logo} height={32} />
          <CIcon customClassName="sidebar-brand-narrow" icon={sygnet} height={32} />
        </CSidebarBrand>
        <CCloseButton
          className="d-lg-none"
          dark
          onClick={() => dispatch({ type: 'set', sidebarShow: false })}
        />
      </CSidebarHeader>
      <AppSidebarNav items={[...navigationTranslate,]} />
      <CSidebarFooter className="border-top d-none d-lg-flex">
        <CSidebarToggler
          onClick={() => dispatch(setSidebarUnfoldable(!unfoldable))}
        />
      </CSidebarFooter>
    </CSidebar>
  )
};

export default React.memo(AppSidebar);
