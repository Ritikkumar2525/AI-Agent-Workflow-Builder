'use client';

import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_CURRENT_USER_ORGS } from '@/lib/graphql/queries';
import { useAuth } from './useAuth';
import type { OrgMember, Organization, OrgRole } from '@/types';

interface OrgContext {
  currentOrg: Organization | null;
  orgs: (OrgMember & { organization: Organization })[];
  userRole: OrgRole | null;
  isLoading: boolean;
  setCurrentOrg: (orgId: string) => void;
}

export function useOrg(): OrgContext {
  const { user, isAuthenticated } = useAuth();
  const [currentOrgId, setCurrentOrgId] = useState<string | null>(null);

  const { data, loading } = useQuery(GET_CURRENT_USER_ORGS, {
    variables: { userId: user?.id },
    skip: !user?.id || !isAuthenticated,
  });

  const typedData = data as any;

  // Load saved org from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('current_org_id');
      if (saved) setCurrentOrgId(saved);
    }
  }, []);

  // Auto-select first org if none selected
  useEffect(() => {
    if (typedData?.org_members?.length > 0 && !currentOrgId) {
      const firstOrgId = typedData.org_members[0].organization.id;
      setCurrentOrgId(firstOrgId);
      if (typeof window !== 'undefined') {
        localStorage.setItem('current_org_id', firstOrgId);
      }
    }
  }, [typedData, currentOrgId]);

  const setCurrentOrg = useCallback((orgId: string) => {
    setCurrentOrgId(orgId);
    if (typeof window !== 'undefined') {
      localStorage.setItem('current_org_id', orgId);
    }
  }, []);

  const orgs = typedData?.org_members || [];
  const currentMembership = orgs.find((m: any) => m.organization.id === currentOrgId);
  const currentOrg = currentMembership?.organization || null;
  const userRole = (currentMembership?.role as OrgRole) || null;

  return {
    currentOrg,
    orgs,
    userRole,
    isLoading: loading,
    setCurrentOrg,
  };
}
