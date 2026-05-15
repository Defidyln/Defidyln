/**
 * OSC Bridge
 * Listens for OSC messages from AbletonOSC (https://github.com/ideoforms/AbletonOSC)
 * and translates them into internal events for the AnalysisEngine.
 *
 * AbletonOSC default port: 11000 (receive), 11001 (send back)
 * This bridge listens on 11001 (messages FROM Ableton TO us).
 */

const osc = require('osc');
const { EventEmitter } = require('events');

const ABLETONOSC_PORT = 11001; // port Ableton sends data TO (our receive port)
const SEND_PORT = 11000;       // port AbletonOSC listens on (we send commands here)

class OSCBridge extends EventEmitter {
  constructor() {
    super();
    this.udpPort = null;
    this.connected = false;
    this.meterSubscriptions = new Set();
  }

  start() {
    try {
      this.udpPort = new osc.UDPPort({
        localAddress: '0.0.0.0',
        localPort: ABLETONOSC_PORT,
        remoteAddress: '127.0.0.1',
        remotePort: SEND_PORT,
        metadata: true,
      });

      this.udpPort.on('message', (msg) => this._handleMessage(msg));

      this.udpPort.on('ready', () => {
        console.log(`[OSC] Bridge listening on port ${ABLETONOSC_PORT}`);
        this.connected = true;
        this.emit('connected');
        this._subscribeToMeters();
      });

      this.udpPort.on('error', (err) => {
        console.warn(`[OSC] Bridge error (Ableton not connected?): ${err.message}`);
        this.connected = false;
        this.emit('disconnected');
      });

      this.udpPort.open();
    } catch (err) {
      console.warn(`[OSC] Could not open UDP port: ${err.message}`);
    }
  }

  _subscribeToMeters() {
    // Ask AbletonOSC to start sending meter data for all tracks
    this._send('/live/song/start_listen/meter');
  }

  _send(address, args = []) {
    if (!this.udpPort || !this.connected) return;
    try {
      this.udpPort.send({ address, args });
    } catch (err) {
      console.warn(`[OSC] Send error: ${err.message}`);
    }
  }

  _handleMessage(msg) {
    const { address, args } = msg;

    // AbletonOSC sends meter updates as /live/track/get/meter_level <trackIndex> <peakL> <peakR> <rmsL> <rmsR>
    if (address === '/live/track/get/meter_level') {
      const [trackIdx, peakL, peakR, rmsL, rmsR] = (args || []).map(a => a.value);
      const peakDb = Math.max(this._linearToDb(peakL), this._linearToDb(peakR));
      const rmsDb = Math.max(this._linearToDb(rmsL), this._linearToDb(rmsR));
      this.emit('trackMeter', { index: trackIdx, peakDb, rmsDb });
      return;
    }

    // Master meter
    if (address === '/live/master_track/get/meter_level') {
      const [peakL, peakR, rmsL, rmsR] = (args || []).map(a => a.value);
      const peakDb = Math.max(this._linearToDb(peakL), this._linearToDb(peakR));
      const rmsDb = Math.max(this._linearToDb(rmsL), this._linearToDb(rmsR));
      this.emit('masterMeter', { peakDb, rmsDb });
      return;
    }

    // Track name
    if (address === '/live/track/get/name') {
      const [trackIdx, name] = (args || []).map(a => a.value);
      this.emit('trackName', { index: trackIdx, name });
      return;
    }

    // Mute state
    if (address === '/live/track/get/mute') {
      const [trackIdx, mute] = (args || []).map(a => a.value);
      this.emit('trackMute', { index: trackIdx, isMuted: !!mute });
      return;
    }

    // Song/play state
    if (address === '/live/song/get/is_playing') {
      const isPlaying = args && args[0] && args[0].value;
      this.emit('playState', { isPlaying: !!isPlaying });
      return;
    }

    // Tempo
    if (address === '/live/song/get/tempo') {
      const bpm = args && args[0] && args[0].value;
      this.emit('tempo', { bpm });
      return;
    }
  }

  _linearToDb(linear) {
    if (!linear || linear <= 0) return -Infinity;
    return 20 * Math.log10(linear);
  }

  requestTrackInfo(trackIndex) {
    this._send('/live/track/get/name', [{ type: 'i', value: trackIndex }]);
    this._send('/live/track/get/mute', [{ type: 'i', value: trackIndex }]);
  }

  requestSongInfo() {
    this._send('/live/song/get/tempo');
    this._send('/live/song/get/is_playing');
  }

  stop() {
    if (this.udpPort) {
      try {
        this._send('/live/song/stop_listen/meter');
        this.udpPort.close();
      } catch (_) {}
      this.udpPort = null;
    }
    this.connected = false;
  }
}

module.exports = { OSCBridge };
