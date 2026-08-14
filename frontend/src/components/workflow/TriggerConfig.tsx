'use client';

import React, { useState } from 'react';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';

export type TriggerType = 'manual' | 'webhook' | 'scheduled' | 'database_event';

interface TriggerConfigProps {
  initialType?: TriggerType;
  initialConfig?: any;
  onChange: (type: TriggerType, config: any) => void;
}

export function TriggerConfig({ initialType = 'manual', initialConfig = {}, onChange }: TriggerConfigProps) {
  const [type, setType] = useState<TriggerType>(initialType);
  const [config, setConfig] = useState<any>(initialConfig);

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newType = e.target.value as TriggerType;
    setType(newType);
    setConfig({});
    onChange(newType, {});
  };

  const updateConfig = (updates: any) => {
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    onChange(type, newConfig);
  };

  return (
    <div className="rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/[0.08]">
      <h3 className="mb-4 text-lg font-medium tracking-[-0.02em] text-white">Trigger Configuration</h3>
      <div className="space-y-4">
        <Select
          label="Trigger Type"
          value={type}
          onChange={handleTypeChange}
          options={[
            { label: 'Manual', value: 'manual' },
            { label: 'Webhook', value: 'webhook' },
            { label: 'Scheduled', value: 'scheduled' },
            { label: 'Database Event', value: 'database_event' }
          ]}
        />

        {type === 'webhook' && (
          <div className="space-y-4">
            <Input
              label="Webhook URL"
              value={config.url || 'https://api.palmier.io/hooks/12345'}
              readOnly
            />
            <Input
              label="Secret"
              value={config.secret || 'sk_hook_abc123'}
              readOnly
            />
            <p className="text-sm text-[#999999]">
              Send a POST request to this URL to trigger the workflow.
            </p>
          </div>
        )}

        {type === 'scheduled' && (
          <div className="space-y-4">
            <Input
              label="Cron Expression"
              value={config.cron || ''}
              onChange={(e) => updateConfig({ cron: e.target.value })}
              placeholder="*/5 * * * *"
            />
            <p className="text-sm text-[#999999]">
              Standard cron syntax. Leave empty to run once.
            </p>
          </div>
        )}

        {type === 'database_event' && (
          <div className="space-y-4">
            <Input
              label="Table Name"
              value={config.table || ''}
              onChange={(e) => updateConfig({ table: e.target.value })}
              placeholder="users"
            />
            <Select
              label="Operation"
              value={config.operation || 'insert'}
              onChange={(e) => updateConfig({ operation: e.target.value })}
              options={[
                { label: 'INSERT', value: 'insert' },
                { label: 'UPDATE', value: 'update' },
                { label: 'DELETE', value: 'delete' }
              ]}
            />
          </div>
        )}
      </div>
    </div>
  );
}
