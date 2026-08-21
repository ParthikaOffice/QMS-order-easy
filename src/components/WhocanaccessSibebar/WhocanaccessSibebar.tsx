"use client"
import React from 'react'
import AdminDashboardSidebar from '../sidebar/AdminDashboardSidebar'
import { useCurrentUser } from '@/hooks/useCurrentUser';

const WhocanaccessSibebar = () => {
    const user = useCurrentUser();
  return (
    <div>
        {(user?.role==="SUPERADMIN"||user?.role==="ADMIN")&&(<AdminDashboardSidebar role={user?.role} />)}
    </div>
  )
}

export default WhocanaccessSibebar
