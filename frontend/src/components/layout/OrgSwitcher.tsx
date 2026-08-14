'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown, Building } from 'lucide-react';
import { useOrg } from '@/hooks/useOrg';
import { useMutation } from '@apollo/client/react';
import { CREATE_ORGANIZATION } from '@/lib/graphql/mutations';
import { GET_CURRENT_USER_ORGS } from '@/lib/graphql/queries';
import { useAuth } from '@/hooks/useAuth';

export function OrgSwitcher() {
  const { currentOrg, orgs, setCurrentOrg } = useOrg();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const [createOrg, { loading }] = useMutation(CREATE_ORGANIZATION, {
    refetchQueries: [
      { query: GET_CURRENT_USER_ORGS, variables: { userId: user?.id } }
    ]
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);



  const organizations = orgs?.map((m: any) => m.organization) || [];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-1.5 rounded-full ring-1 ring-white/[0.08] bg-white/[0.02] hover:bg-white/[0.06] transition-colors"
      >
        <Building className="w-3.5 h-3.5 text-[#999]" />
        <span className="text-sm font-medium text-white max-w-[100px] truncate">
          {currentOrg ? currentOrg.name : 'No Org'}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-[#999] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl bg-black ring-1 ring-white/[0.08] shadow-2xl overflow-hidden z-50 animate-fade-in origin-top-right">
          <div className="py-1">
            {organizations.map((org: any) => (
              <button
                key={org.id}
                onClick={() => {
                  setCurrentOrg(org.id);
                  setIsOpen(false);
                }}
                className="w-full flex items-center justify-between px-4 py-2 text-sm text-left hover:bg-white/[0.06] transition-colors"
              >
                <span className={`truncate ${org.id === currentOrg.id ? 'text-white font-medium' : 'text-[#999]'}`}>
                  {org.name}
                </span>
                {org.id === currentOrg.id && (
                  <Check className="w-4 h-4 text-white" />
                )}
              </button>
            ))}
          </div>
          <div className="border-t border-white/[0.08] py-1">
            <button 
              disabled={loading}
              onClick={async () => {
                const name = window.prompt("Enter new organization name:");
                if (name && user) {
                  try {
                    // Make slug unique by appending a random string since the previous orphaned attempts took the raw slugs
                    const rawSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                    const slug = `${rawSlug}-${Math.random().toString(36).substring(2, 7)}`;
                    const res = await createOrg({ variables: { name, slug, userId: user.id } });
                    if (res.data?.insert_organizations_one) {
                      setCurrentOrg(res.data.insert_organizations_one.id);
                      setIsOpen(false);
                    }
                  } catch (err) {
                    console.error("Failed to create org:", err);
                    alert("Failed to create organization. Check console for details.");
                  }
                }
              }}
              className="w-full flex items-center px-4 py-2 text-sm text-[#999] hover:text-white hover:bg-white/[0.06] transition-colors disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Organization'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
