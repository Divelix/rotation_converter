import {
    BufferGeometry, CylinderGeometry, Group, Line, LineBasicMaterial, Mesh, MeshBasicMaterial,
    PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export function createFrames() {
    const fixed = new Group()
    const rotating = new Group()
    fixed.rotation.set(-Math.PI / 2, 0, -Math.PI / 2)
    fixed.add(rotating)

    const axes = [
        { direction: new Vector3(1, 0, 0), color: 0xff0000 },
        { direction: new Vector3(0, 1, 0), color: 0x00ff00 },
        { direction: new Vector3(0, 0, 1), color: 0x0000ff },
    ]
    const up = new Vector3(0, 1, 0)
    for (const { direction, color } of axes) {
        const points = [new Vector3(), direction.clone().multiplyScalar(2)]
        fixed.add(new Line(new BufferGeometry().setFromPoints(points), new LineBasicMaterial({ color })))

        const arm = new Mesh(new CylinderGeometry(0.05, 0.05, 1, 10), new MeshBasicMaterial({ color }))
        arm.position.copy(direction).multiplyScalar(0.5)
        arm.quaternion.setFromUnitVectors(up, direction)
        rotating.add(arm)
    }

    function dispose() {
        fixed.traverse(object => {
            if (object instanceof Mesh || object instanceof Line) {
                object.geometry.dispose()
                object.material.dispose()
            }
        })
    }

    return { fixed, rotating, dispose }
}

export function createViewportResize(
    renderer: Pick<WebGLRenderer, 'setDrawingBufferSize'>,
    camera: PerspectiveCamera,
    requestRender: () => void,
) {
    return (width: number, height: number, pixelRatio: number) => {
        if (width <= 0 || height <= 0) return
        renderer.setDrawingBufferSize(width, height, pixelRatio)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        requestRender()
    }
}

export function createRotationScene(canvas: HTMLCanvasElement) {
    let renderer: WebGLRenderer
    try {
        renderer = new WebGLRenderer({ canvas, antialias: true })
    } catch {
        return null
    }

    const scene = new Scene()
    const frames = createFrames()
    scene.add(frames.fixed)
    const camera = new PerspectiveCamera(45, 1, 0.1, 1000)
    camera.position.set(2, 2, 2)
    const controls = new OrbitControls(camera, canvas)
    controls.enablePan = false
    controls.enableZoom = false

    let pending: number | undefined
    function requestRender() {
        if (pending !== undefined) return
        pending = requestAnimationFrame(() => {
            pending = undefined
            renderer.render(scene, camera)
        })
    }

    const resize = createViewportResize(renderer, camera, requestRender)
    controls.addEventListener('change', requestRender)
    requestRender()

    function setOrientation(quat: readonly [number, number, number, number]) {
        frames.rotating.quaternion.set(...quat)
        requestRender()
    }

    function setTheme(dark: boolean) {
        renderer.setClearColor(dark ? 0x222222 : 0xd8d8d8)
        requestRender()
    }

    function dispose() {
        controls.removeEventListener('change', requestRender)
        controls.dispose()
        if (pending !== undefined) cancelAnimationFrame(pending)
        frames.dispose()
        renderer.dispose()
    }

    return { setOrientation, setTheme, resize, resetCamera: () => controls.reset(), dispose }
}
