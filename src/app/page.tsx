"use client";

import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { ArrowUpCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export default function RobotArmPage() {
    const isDesktop = useMediaQuery("(min-width: 768px)");

    // State now includes 3 Arm Joints + Base + Claw
    const [state, setState] = useState({
        base: 0,
        j1: 20, // Shoulder
        j2: -60, // Elbow
        j3: -60, // Wrist
        claw: 0.0,
    });

    const stateRef = useRef(state);
    useEffect(() => {
        stateRef.current = state;
    }, [state]);

    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        // --- SCENE SETUP ---
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x202020);

        const camera = new THREE.PerspectiveCamera(
            50,
            window.innerWidth / window.innerHeight,
            0.1,
            1000,
        );
        camera.position.set(10, 8, 10);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.shadowMap.enabled = true;
        containerRef.current.appendChild(renderer.domElement);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        // --- LIGHTING ---
        scene.add(new THREE.AmbientLight(0xffffff, 0.6));
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
        dirLight.position.set(10, 20, 10);
        dirLight.castShadow = true;
        scene.add(dirLight);

        scene.add(new THREE.GridHelper(20, 20, 0x444444, 0x333333));

        // --- MATERIALS ---
        const matMetal = new THREE.MeshStandardMaterial({
            color: 0x555555,
            metalness: 0.6,
            roughness: 0.4,
        });
        const matArm = new THREE.MeshStandardMaterial({
            color: 0xffa500,
            metalness: 0.3,
            roughness: 0.5,
        }); // Orange
        const matJoint = new THREE.MeshStandardMaterial({
            color: 0x111111,
            metalness: 0.8,
            roughness: 0.2,
        }); // Black
        const matClaw = new THREE.MeshStandardMaterial({
            color: 0x00ffff,
            metalness: 0.5,
            roughness: 0.3,
            emissive: 0x004444,
        }); // Cyan

        // --- ROBOT STRUCTURE ---

        // STATIC BASE
        const baseGeo = new THREE.CylinderGeometry(1.2, 1.5, 0.5, 32);
        const baseMesh = new THREE.Mesh(baseGeo, matMetal);
        baseMesh.position.y = 0.25;
        baseMesh.receiveShadow = true;
        scene.add(baseMesh);

        // BASE ROTATION PIVOT
        const basePivot = new THREE.Group();
        basePivot.position.y = 0.5;
        scene.add(basePivot);

        const turnTableGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.4, 32);
        const turnTableMesh = new THREE.Mesh(turnTableGeo, matJoint);
        turnTableMesh.position.y = 0.2;
        basePivot.add(turnTableMesh);

        // --- JOINT 1 (Shoulder) ---
        const joint1Pivot = new THREE.Group();
        joint1Pivot.position.y = 0.4;
        basePivot.add(joint1Pivot);

        const j1Visual = new THREE.Mesh(
            new THREE.SphereGeometry(0.4),
            matJoint,
        );
        joint1Pivot.add(j1Visual);

        // ARM 1 (Boom)
        const arm1Length = 3.0;
        const arm1Group = new THREE.Group();
        joint1Pivot.add(arm1Group);

        const arm1Geo = new THREE.BoxGeometry(0.5, arm1Length, 0.5);
        const arm1Mesh = new THREE.Mesh(arm1Geo, matArm);
        arm1Mesh.position.y = arm1Length / 2;
        arm1Mesh.castShadow = true;
        arm1Group.add(arm1Mesh);

        // --- JOINT 2 (Elbow) ---
        const joint2Pivot = new THREE.Group();
        joint2Pivot.position.y = arm1Length;
        arm1Group.add(joint2Pivot);

        const j2Visual = new THREE.Mesh(
            new THREE.SphereGeometry(0.35),
            matJoint,
        );
        joint2Pivot.add(j2Visual);

        // ARM 2 (Stick)
        const arm2Length = 2.5;
        const arm2Group = new THREE.Group();
        joint2Pivot.add(arm2Group);

        const arm2Geo = new THREE.BoxGeometry(0.4, arm2Length, 0.4);
        const arm2Mesh = new THREE.Mesh(arm2Geo, matArm);
        arm2Mesh.position.y = arm2Length / 2;
        arm2Mesh.castShadow = true;
        arm2Group.add(arm2Mesh);

        // --- JOINT 3 (Wrist) ---
        const joint3Pivot = new THREE.Group();
        joint3Pivot.position.y = arm2Length;
        arm2Group.add(joint3Pivot);

        const j3Visual = new THREE.Mesh(
            new THREE.SphereGeometry(0.25),
            matJoint,
        );
        joint3Pivot.add(j3Visual);

        // ARM 3
        const arm3Length = 1.5;
        const arm3Group = new THREE.Group();
        joint3Pivot.add(arm3Group);

        const arm3Geo = new THREE.BoxGeometry(0.3, arm3Length, 0.3);
        const arm3Mesh = new THREE.Mesh(arm3Geo, matArm);
        arm3Mesh.position.y = arm3Length / 2;
        arm3Mesh.castShadow = true;
        arm3Group.add(arm3Mesh);

        // --- CLAW ---
        const clawPivot = new THREE.Group();
        clawPivot.position.y = arm3Length;
        arm3Group.add(clawPivot);

        const clawBase = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.25, 0.3, 16),
            matClaw,
        );
        clawBase.position.y = 0.15;
        clawPivot.add(clawBase);

        // Fingers
        const fingerPivot1 = new THREE.Group();
        fingerPivot1.position.set(0, 0.3, 0);
        clawPivot.add(fingerPivot1);

        const fingerPivot2 = new THREE.Group();
        fingerPivot2.position.set(0, 0.3, 0);
        clawPivot.add(fingerPivot2);

        const fingerGeo = new THREE.BoxGeometry(0.1, 0.8, 0.15);

        const finger1 = new THREE.Mesh(fingerGeo, matClaw);
        finger1.position.set(0.1, 0.4, 0);
        fingerPivot1.add(finger1);

        const finger2 = new THREE.Mesh(fingerGeo, matClaw);
        finger2.position.set(-0.1, 0.4, 0);
        fingerPivot2.add(finger2);

        // --- ANIMATION LOOP ---
        const animate = () => {
            requestAnimationFrame(animate);

            const { base, j1, j2, j3, claw } = stateRef.current;

            basePivot.rotation.y = THREE.MathUtils.degToRad(base);
            arm1Group.rotation.z = THREE.MathUtils.degToRad(j1);
            arm2Group.rotation.z = THREE.MathUtils.degToRad(j2);
            arm3Group.rotation.z = THREE.MathUtils.degToRad(j3);

            const fingerAngle = THREE.MathUtils.clamp(claw, 0, 0.6);
            fingerPivot1.rotation.z = -fingerAngle;
            fingerPivot2.rotation.z = fingerAngle;

            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        // --- CLEANUP ---
        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener("resize", handleResize);

        const currentContainer = containerRef.current;

        return () => {
            window.removeEventListener("resize", handleResize);
            if (currentContainer)
                currentContainer.removeChild(renderer.domElement);
        };
    }, []);

    // Helper to update state for sliders
    const handleSliderChange =
        (key: keyof typeof state) => (value: number[]) => {
            setState((prev) => ({ ...prev, [key]: value[0] }));
        };

    return (
        <div
            className="w-full h-svh relative overflow-hidden"
            ref={containerRef}
        >
            <Drawer
                direction={isDesktop ? "right" : "bottom"}
                handleOnly={true}
            >
                <DrawerTrigger
                    className={cn(
                        "absolute z-50",
                        isDesktop
                            ? "-rotate-90 right-8 top-1/2 -translate-y-1/2"
                            : "bottom-4 left-1/2 -translate-x-1/2",
                    )}
                >
                    <ArrowUpCircle className="h-10 w-10" />
                </DrawerTrigger>
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle className="text-left">
                            Controllers
                        </DrawerTitle>
                    </DrawerHeader>

                    <div className="p-4 pb-8 space-y-6 overflow-y-auto max-h-[80vh]">
                        {/* Base Section */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <Label className="text-base">
                                    Base Rotation
                                </Label>
                                <span className="text-sm text-muted-foreground font-mono">
                                    {state.base}°
                                </span>
                            </div>
                            <Slider
                                min={-180}
                                max={180}
                                step={1}
                                value={[state.base]}
                                onValueChange={handleSliderChange("base")}
                                className="bg-neutral-300 **:[[role=slider]]:bg-neutral-500 [&_.bg-primary]:bg-neutral-500"
                            />
                        </div>

                        {/* Joint 1 */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <Label className="text-base">
                                    Joint 1 (Shoulder)
                                </Label>
                                <span className="text-sm font-mono text-orange-400">
                                    {state.j1}°
                                </span>
                            </div>
                            <Slider
                                min={-180}
                                max={180}
                                step={1}
                                value={[state.j1]}
                                onValueChange={handleSliderChange("j1")}
                                className="bg-orange-300 **:[[role=slider]]:bg-orange-500 [&_.bg-primary]:bg-orange-500"
                            />
                        </div>

                        {/* Joint 2 */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <Label className="text-base">
                                    Joint 2 (Elbow)
                                </Label>
                                <span className="text-sm font-mono text-orange-400">
                                    {state.j2}°
                                </span>
                            </div>
                            <Slider
                                min={-180}
                                max={180}
                                step={1}
                                value={[state.j2]}
                                onValueChange={handleSliderChange("j2")}
                                className="bg-orange-300 **:[[role=slider]]:bg-orange-500 [&_.bg-primary]:bg-orange-500"
                            />
                        </div>

                        {/* Joint 3 */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <Label className="text-base">
                                    Joint 3 (Wrist)
                                </Label>
                                <span className="text-sm font-mono text-orange-400">
                                    {state.j3}°
                                </span>
                            </div>
                            <Slider
                                min={-180}
                                max={180}
                                step={1}
                                value={[state.j3]}
                                onValueChange={handleSliderChange("j3")}
                                className="bg-orange-300 **:[[role=slider]]:bg-orange-500 [&_.bg-primary]:bg-orange-500"
                            />
                        </div>

                        {/* Claw */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <Label className="text-base">Claw</Label>
                                <span className="text-sm font-mono text-cyan-400">
                                    {state.claw > 0.4 ? "Open" : "Closed"}
                                </span>
                            </div>
                            <Slider
                                min={0}
                                max={0.6}
                                step={0.01}
                                value={[state.claw]}
                                onValueChange={handleSliderChange("claw")}
                                className="bg-cyan-300 **:[[role=slider]]:bg-cyan-500 [&_.bg-primary]:bg-cyan-500"
                            />
                        </div>
                    </div>
                </DrawerContent>
            </Drawer>
        </div>
    );
}
