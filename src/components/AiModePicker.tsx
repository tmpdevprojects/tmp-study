import { useState } from 'react';
import { localSupported, setAiMode, useLocalAi } from '../lib/localAi';

export default function AiModePicker() {
  const [device, setDevice] = useState(useLocalAi());
  const choose = (value: string) => { setAiMode(value === 'device' ? 'device' : 'puter'); setDevice(value === 'device'); };
  return <div>
    <label className="form-label">AI engine
      <select value={device ? 'device' : 'puter'} onChange={(event) => choose(event.target.value)}>
        <option value="device" disabled={!localSupported()}>On this device (no account, about 1 GB download)</option>
        <option value="puter">Puter (online, needs an account)</option>
      </select>
    </label>
    <p className="fine-print">{localSupported() ? 'On-device keeps your prompts on this device. Mock papers and marking need Puter.' : 'This browser does not support on-device AI, so Puter is used.'}</p>
  </div>;
}
