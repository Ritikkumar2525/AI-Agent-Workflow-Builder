'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { StepTypeSelector } from './StepTypeSelector';
import { StepType } from './StepCard';

interface StepConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  initialData?: any;
}

export function StepConfigModal({
  isOpen,
  onClose,
  onSave,
  initialData
}: StepConfigModalProps) {
  const [type, setType] = useState<StepType | undefined>(initialData?.type);
  const [name, setName] = useState(initialData?.name || '');
  const [config, setConfig] = useState<any>(initialData?.config || {});

  useEffect(() => {
    if (isOpen) {
      setType(initialData?.type);
      setName(initialData?.name || '');
      setConfig(initialData?.config || {});
    }
  }, [isOpen, initialData]);

  const handleSave = () => {
    onSave({ type, name, config });
    onClose();
  };

  const renderConfig = () => {
    switch (type) {
      case 'llm_call':
        return (
          <div className="space-y-4">
            <Select
              label="Model"
              value={config.model || 'gpt-4'}
              onChange={(e) => setConfig({ ...config, model: e.target.value })}
              options={[
                { label: 'GPT-4', value: 'gpt-4' },
                { label: 'GPT-3.5', value: 'gpt-3.5-turbo' },
                { label: 'Claude 3', value: 'claude-3' }
              ]}
            />
            <Textarea
              label="System Prompt"
              value={config.systemPrompt || ''}
              onChange={(e) => setConfig({ ...config, systemPrompt: e.target.value })}
              placeholder="You are a helpful assistant..."
            />
            <Textarea
              label="Prompt"
              value={config.prompt || ''}
              onChange={(e) => setConfig({ ...config, prompt: e.target.value })}
              placeholder="Enter your prompt here..."
            />
            <div className="space-y-2">
              <label className="block text-sm font-medium text-white">Temperature: {config.temperature || 0.7}</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={config.temperature || 0.7}
                onChange={(e) => setConfig({ ...config, temperature: parseFloat(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>
        );
      case 'http_request':
        return (
          <div className="space-y-4">
            <Input
              label="URL"
              value={config.url || ''}
              onChange={(e) => setConfig({ ...config, url: e.target.value })}
              placeholder="https://api.example.com"
            />
            <Select
              label="Method"
              value={config.method || 'GET'}
              onChange={(e) => setConfig({ ...config, method: e.target.value })}
              options={[
                { label: 'GET', value: 'GET' },
                { label: 'POST', value: 'POST' },
                { label: 'PUT', value: 'PUT' },
                { label: 'DELETE', value: 'DELETE' }
              ]}
            />
            <Textarea
              label="Headers (JSON)"
              value={config.headers || ''}
              onChange={(e) => setConfig({ ...config, headers: e.target.value })}
              placeholder={'{\n  "Authorization": "Bearer token"\n}'}
            />
            <Textarea
              label="Body (JSON)"
              value={config.body || ''}
              onChange={(e) => setConfig({ ...config, body: e.target.value })}
              placeholder={'{\n  "key": "value"\n}'}
            />
          </div>
        );
      case 'db_write':
        return (
          <div className="space-y-4">
            <Input
              label="Table"
              value={config.table || ''}
              onChange={(e) => setConfig({ ...config, table: e.target.value })}
              placeholder="users"
            />
            <Select
              label="Operation"
              value={config.operation || 'insert'}
              onChange={(e) => setConfig({ ...config, operation: e.target.value })}
              options={[
                { label: 'Insert', value: 'insert' },
                { label: 'Update', value: 'update' }
              ]}
            />
            <Textarea
              label="Data Fields (JSON)"
              value={config.fields || ''}
              onChange={(e) => setConfig({ ...config, fields: e.target.value })}
              placeholder={'{\n  "status": "active"\n}'}
            />
          </div>
        );
      case 'notify':
        return (
          <div className="space-y-4">
            <Select
              label="Channel"
              value={config.channel || 'slack'}
              onChange={(e) => setConfig({ ...config, channel: e.target.value })}
              options={[
                { label: 'Slack', value: 'slack' },
                { label: 'Email', value: 'email' }
              ]}
            />
            <Input
              label="Recipient"
              value={config.recipient || ''}
              onChange={(e) => setConfig({ ...config, recipient: e.target.value })}
              placeholder="user@example.com or #channel"
            />
            <Textarea
              label="Message"
              value={config.message || ''}
              onChange={(e) => setConfig({ ...config, message: e.target.value })}
              placeholder="Hello world!"
            />
          </div>
        );
      case 'conditional_branch':
        return (
          <div className="space-y-4">
            <Input
              label="Field"
              value={config.field || ''}
              onChange={(e) => setConfig({ ...config, field: e.target.value })}
              placeholder="output.status"
            />
            <Select
              label="Operator"
              value={config.operator || 'equals'}
              onChange={(e) => setConfig({ ...config, operator: e.target.value })}
              options={[
                { label: 'Equals', value: 'equals' },
                { label: 'Not Equals', value: 'not_equals' },
                { label: 'Contains', value: 'contains' },
                { label: 'Greater Than', value: 'gt' }
              ]}
            />
            <Input
              label="Value"
              value={config.value || ''}
              onChange={(e) => setConfig({ ...config, value: e.target.value })}
              placeholder="success"
            />
            <Input
              label="True Step Order"
              type="number"
              value={config.trueStep || ''}
              onChange={(e) => setConfig({ ...config, trueStep: parseInt(e.target.value) })}
            />
            <Input
              label="False Step Order"
              type="number"
              value={config.falseStep || ''}
              onChange={(e) => setConfig({ ...config, falseStep: parseInt(e.target.value) })}
            />
          </div>
        );
      case 'approval_gate':
        return (
          <div className="space-y-4">
            <Textarea
              label="Approval Message"
              value={config.message || ''}
              onChange={(e) => setConfig({ ...config, message: e.target.value })}
              placeholder="Please approve this action..."
            />
            <Input
              label="Required Role"
              value={config.requiredRole || ''}
              onChange={(e) => setConfig({ ...config, requiredRole: e.target.value })}
              placeholder="admin"
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? "Edit Step" : "Add Step"}>
      <div className="space-y-6">
        <div className="space-y-4">
          <Input
            label="Step Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="E.g. Generate Summary"
          />
          
          <div>
            <label className="mb-2 block text-sm font-medium text-white">Step Type</label>
            <StepTypeSelector selectedType={type} onSelect={setType} />
          </div>
        </div>

        {type && (
          <div className="space-y-4 rounded-xl bg-white/[0.04] p-5 ring-1 ring-white/[0.08]">
            <h4 className="font-medium tracking-[-0.02em] text-white">Configuration</h4>
            {renderConfig()}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
          <button
            onClick={onClose}
            className="rounded-full bg-white/[0.08] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/[0.12]"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name || !type}
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            Save Step
          </button>
        </div>
      </div>
    </Modal>
  );
}
