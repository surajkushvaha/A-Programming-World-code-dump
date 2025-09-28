import { AnimationMixer, Object3D, LoopRepeat, LoopOnce, AnimationClip } from "three";
import { logger } from "../utils";

export class AnimationManager {
    private mixers: AnimationMixer[] = [];
    private mixerMap = new Map<Object3D, AnimationMixer>();
    private tagMap = new Map<string, Object3D[]>();
    private animationMap = new Map<Object3D, AnimationClip[]>();
    private skipUpdate = false;
    private customEventMap = new Map<Object3D, Map<string, () => void>>();

    private onPlayCallback?: (obj: Object3D, name: string) => void;
    private onStopCallback?: (obj: Object3D, name: string) => void;

    private objectTags = new Map<Object3D, Set<string>>();
    private fadeDuration = 0.3;
    private defaultLoopMode: typeof LoopRepeat | typeof LoopOnce = LoopRepeat;


    public onPlay(callback: (obj: Object3D, name: string) => void) {
        this.onPlayCallback = callback;
    }

    public onStop(callback: (obj: Object3D, name: string) => void) {
        this.onStopCallback = callback;
    }

    public setDefaultLoopMode(mode: typeof LoopRepeat | typeof LoopOnce) {
        this.defaultLoopMode = mode;
        logger.log("Set default loop mode to", mode === LoopRepeat ? "LoopRepeat" : "LoopOnce");
    }

    private onAnimationEndListener = (e: any) => {
        const cb = this.customEventMap.get(e.target?.getRoot())?.get(e.action.getClip().name);
        if (cb) {
            logger.log("Animation ended:", e.action.getClip().name);
            cb();
        }
    };

    public bindAnimations(
        obj: Object3D | { scene: Object3D; animations: AnimationClip[] },
        loop: boolean = true,
        autoPlay: boolean = true
    ) {
        const root = "scene" in obj ? obj.scene : obj;
        const animations = obj.animations;

        if (this.mixerMap.has(root)) {
            if (animations) {
                this.animationMap.set(root, animations);
                logger.log("Rebinding animations for object:", root);
            } else {
                logger.log("[AnimationManager] Already bound:", root);
            }
            return;
        }

        if (!animations?.length) return;

        const mixer = new AnimationMixer(root);
        this.mixers.push(mixer);
        this.mixerMap.set(root, mixer);
        this.animationMap.set(root, animations);
        logger.log("Bound animations to object:", root);

        if (autoPlay) {
            animations.forEach((clip) => {
                const action = mixer.clipAction(clip);
                const loopMode = loop ? this.defaultLoopMode : LoopOnce;
                action.setLoop(loopMode, loop ? Infinity : 0);
                if (!loop) action.clampWhenFinished = true;
                action.play();
                logger.log("Playing animation:", clip.name);
            });
        }
    }

    public unbindAnimations(obj: Object3D) {
        const mixer = this.mixerMap.get(obj);
        if (!mixer) return;

        logger.log("Unbinding animations from object:", obj);
        mixer.removeEventListener("finished", this.onAnimationEndListener);

        mixer.stopAllAction();
        mixer.uncacheRoot(obj);
        this.mixerMap.delete(obj);
        this.animationMap.delete(obj);
        this.mixers = this.mixers.filter(m => m !== mixer);
    }

    public dispose() {
        this.mixers.forEach(m => {
            m.removeEventListener("finished", this.onAnimationEndListener);
            m.uncacheRoot(m.getRoot());
        });
        this.mixers = [];
        this.mixerMap.clear();
        this.animationMap.clear();
        this.tagMap.clear();
        logger.log("Disposed of all animations and resources.");
    }

    public tagObject(tag: string, obj: Object3D) {
        if (!this.objectTags.has(obj)) this.objectTags.set(obj, new Set());
        this.objectTags.get(obj)!.add(tag);

        const list = this.tagMap.get(tag) ?? [];
        if (!list.includes(obj)) {
            list.push(obj);
            this.tagMap.set(tag, list);
            logger.log(`Tagged object with "${tag}":`, obj);
        }
    }

    public pauseAnimation(obj: Object3D, name: string) {
        const clip = this.animationMap.get(obj)?.find(c => c.name === name);
        const action = clip && this.mixerMap.get(obj)?.clipAction(clip);
        if (action) {
            action.paused = true;
            logger.log(`Paused animation "${name}" on object:`, obj);
        }
    }

    public onAnimationEnd(obj: Object3D, name: string, callback: () => void) {
        if (!this.customEventMap.has(obj)) this.customEventMap.set(obj, new Map());
        this.customEventMap.get(obj)!.set(name, callback);
        logger.log(`Added end callback for animation "${name}" on object:`, obj);
    }

    public getPlayingAnimations(obj: Object3D): string[] {
        const mixer = this.mixerMap.get(obj);
        const clips = this.animationMap.get(obj);
        if (!mixer || !clips) return [];
        return clips.filter(c => mixer.clipAction(c)?.isRunning()).map(c => c.name);
    }

    public resumeAnimation(obj: Object3D, name: string) {
        const clip = this.animationMap.get(obj)?.find(c => c.name === name);
        const action = clip && this.mixerMap.get(obj)?.clipAction(clip);
        if (action) {
            action.paused = false;
            logger.log(`Resumed animation "${name}" on object:`, obj);
        }
    }

    public getTagsFor(obj: Object3D): string[] {
        return Array.from(this.objectTags.get(obj) ?? []);
    }

    public untagObject(tag: string, obj: Object3D) {
        this.objectTags.delete(obj);

        const list = this.tagMap.get(tag);
        if (!list) return;
        const filtered = list.filter(o => o !== obj);
        filtered.length ? this.tagMap.set(tag, filtered) : this.tagMap.delete(tag);
        logger.log(`Untagged object from "${tag}":`, obj);
    }

    public untagAll(obj: Object3D) {
        this.tagMap.forEach((list, tag) => {
            const filtered = list.filter(o => o !== obj);
            filtered.length ? this.tagMap.set(tag, filtered) : this.tagMap.delete(tag);
        });
        logger.log(`Untagged all tags from object:`, obj);
    }

    public getAvailableAnimations(obj: Object3D): string[] {
        return this.animationMap.get(obj)?.map(c => c.name) ?? [];
    }

    public hasAnimation(obj: Object3D, name: string): boolean {
        return this.animationMap.get(obj)?.some(c => c.name === name) ?? false;
    }

    public bindByTag(tag: string, loop: boolean = true, autoPlay: boolean = true) {
        this.tagMap.get(tag)?.forEach(obj => {
            const animations = (obj as any).animations;
            if (animations) {
                this.bindAnimations({ scene: obj, animations }, loop, autoPlay);
                logger.log(`Bound animations by tag "${tag}" for object:`, obj);
            }
        });
    }

    public playAllByTag(tag: string, loop: boolean = true) {
        this.tagMap.get(tag)?.forEach(obj => {
            const clips = this.animationMap.get(obj);
            clips?.forEach(c => this.playAnimationByName(obj, c.name, loop));
            logger.log(`Playing all animations by tag "${tag}" for object:`, obj);
        });
    }

    public playAnimationByName(
        obj: Object3D,
        name: string,
        loop: boolean = true,
        onFinish?: () => void
    ) {
        const mixer = this.mixerMap.get(obj);
        const clips = this.animationMap.get(obj);
        if (!mixer || !clips) return;

        mixer.addEventListener("finished", (e) => {
            const cb = this.customEventMap.get(obj)?.get(e.action.getClip().name);
            cb?.();
        });

        const clip = clips.find(c => c.name === name);
        if (!clip) return;

        const action = mixer.clipAction(clip);
        action.reset().fadeIn(0.3).play();
        loop ? action.setLoop(LoopRepeat, Infinity) : action.setLoop(LoopOnce, 0);
        if (!loop) action.clampWhenFinished = true;

        logger.log(`Playing animation "${name}" on object:`, obj);

        if (this.onPlayCallback) this.onPlayCallback(obj, name);

        if (onFinish) {
            const listener = (e: any) => {
                if (e.action?.getClip?.().name === name) {
                    mixer.removeEventListener("finished", listener);
                    onFinish();
                    if (this.onStopCallback) this.onStopCallback(obj, name);
                }
            };
            mixer.addEventListener("finished", listener);
        }
    }

    public stopAnimationByName(obj: Object3D, name: string) {
        const mixer = this.mixerMap.get(obj);
        const clips = this.animationMap.get(obj);
        if (!mixer || !clips) return;

        const clip = clips.find(c => c.name === name);
        if (clip) {
            const action = mixer.clipAction(clip);
            action.fadeOut(0.3).stop();
            if (this.onStopCallback) this.onStopCallback(obj, name);
            logger.log(`Stopped animation "${name}" on object:`, obj);
        }
    }

    public toggleAnimation(obj: Object3D, name: string) {
        const mixer = this.mixerMap.get(obj);
        const clips = this.animationMap.get(obj);
        if (!mixer || !clips) return;

        const clip = clips.find(c => c.name === name);
        if (!clip) return;

        const action = mixer.clipAction(clip);
        if (action.isRunning()) {
            action.stop();
            this.onStopCallback?.(obj, name);
            logger.log(`Stopped animation "${name}" on object:`, obj);
        } else {
            action.reset().fadeIn(0.3).play();
            this.onPlayCallback?.(obj, name);
            logger.log(`Started animation "${name}" on object:`, obj);
        }
    }

    public crossFadeTo(obj: Object3D, fromName: string, toName: string, duration = 0.5) {
        const mixer = this.mixerMap.get(obj);
        const clips = this.animationMap.get(obj);
        if (!mixer || !clips) return;

        const fromClip = clips.find(c => c.name === fromName);
        const toClip = clips.find(c => c.name === toName);
        if (!fromClip || !toClip) return;

        mixer.clipAction(fromClip).fadeOut(duration);
        mixer.clipAction(toClip).reset().fadeIn(duration).play();

        logger.log(`Crossfading from "${fromName}" to "${toName}" on object:`, obj);
    }

    public queueAnimations(obj: Object3D, names: string[], loopLast = false) {
        const mixer = this.mixerMap.get(obj);
        const clips = this.animationMap.get(obj);
        if (!mixer || !clips) return;

        let index = 0;

        const playNext = () => {
            if (index >= names.length) return;

            const clip = clips.find(c => c.name === names[index]);
            if (!clip) return;

            const action = mixer.clipAction(clip);
            action.reset().fadeIn(0.3).play();

            const isLast = index === names.length - 1;
            action.setLoop(loopLast && isLast ? LoopRepeat : LoopOnce, loopLast && isLast ? Infinity : 0);
            action.clampWhenFinished = true;

            mixer.addEventListener("finished", function listener(e: any) {
                if (e.action.getClip().name === clip.name) {
                    mixer.removeEventListener("finished", listener);
                    index++;
                    playNext();
                }
            });
        };

        playNext();
        logger.log(`Queued animations "${names.join(", ")}" on object:`, obj);
    }

    public updateMixers(deltaTime: number) {
        if (this.skipUpdate) return;
        this.mixers.forEach(mixer => mixer.update(deltaTime));
        logger.log(`Updated mixers with deltaTime: ${deltaTime}`);
    }

    public setUpdateEnabled(enabled: boolean) {
        this.skipUpdate = !enabled;
        logger.log("Mixer updates", enabled ? "enabled" : "disabled");
    }
    public pauseAnimationsFor(obj: Object3D) {
        this.mixerMap.get(obj)!.timeScale = 0;
        logger.log("Paused animations for object:", obj);
    }

    public resumeAnimationsFor(obj: Object3D) {
        this.mixerMap.get(obj)!.timeScale = 1;
        logger.log("Resumed animations for object:", obj);
    }

    public pauseAllAnimations() {
        this.mixers.forEach(m => m.timeScale = 0);
        logger.log("Paused all animations.");
    }

    public resumeAllAnimations() {
        this.mixers.forEach(m => m.timeScale = 1);
        logger.log("Resumed all animations.");
    }

    public pauseByTag(tag: string) {
        this.tagMap.get(tag)?.forEach(obj => this.pauseAnimationsFor(obj));
        logger.log(`Paused animations by tag "${tag}".`);
    }

    public resumeByTag(tag: string) {
        this.tagMap.get(tag)?.forEach(obj => this.resumeAnimationsFor(obj));
        logger.log(`Resumed animations by tag "${tag}".`);
    }

    public stopAnimationByTag(tag: string) {
        this.tagMap.get(tag)?.forEach(obj => this.stopAnimationsFor(obj));
        logger.log(`Stopped animations by tag "${tag}".`);
    }

    public stopAnimationsFor(obj: Object3D) {
        const mixer = this.mixerMap.get(obj);
        if (mixer) {
            mixer.stopAllAction();
            this.mixers = this.mixers.filter(m => m !== mixer);
            this.mixerMap.delete(obj);
            logger.log(`Stopped all animations for object:`, obj);
        }
    }

    public stopAllAnimations() {
        this.mixers.forEach(m => m.stopAllAction());
        logger.log("Stopped all animations.");
    }

    public isPlaying(obj: Object3D): boolean {
        const mixer = this.mixerMap.get(obj);
        const clips = this.animationMap.get(obj);
        return !!mixer && !!clips?.some(c => mixer.existingAction(c)?.isRunning());
    }

    public isAnyPlayingByTag(tag: string): boolean {
        return !!this.tagMap.get(tag)?.some(obj => this.isPlaying(obj));
    }

    public getCurrentAnimation(obj: Object3D): string | null {
        const mixer = this.mixerMap.get(obj);
        const clips = this.animationMap.get(obj);
        if (!mixer || !clips) return null;

        for (const clip of clips) {
            const action = mixer.existingAction(clip);
            if (action?.isRunning()) return clip.name;
        }
        return null;
    }

    public hasAnimationFor(obj: Object3D): boolean {
        return this.mixerMap.has(obj);
    }

    public setSpeed(obj: Object3D, speed: number) {
        const mixer = this.mixerMap.get(obj);
        if (mixer) {
            mixer.timeScale = speed;
            logger.log(`Set speed to ${speed} for object:`, obj);
        }
    }

    public clone(): AnimationManager {
        const clone = new AnimationManager();
        logger.log("Cloned AnimationManager.");
        return clone;
    }

    public getAllTags(): string[] {
        return Array.from(this.tagMap.keys());
    }

    public getBoundObjects(): Object3D[] {
        return Array.from(this.mixerMap.keys());
    }

    public getMixer(obj: Object3D): AnimationMixer | undefined {
        return this.mixerMap.get(obj);
    }

    public setFadeDuration(duration: number) {
        this.fadeDuration = duration;
        logger.log("Set fade duration to", duration);
    }
}
