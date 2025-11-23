extends Sprite3D

var image: Image
var camera_callback: JavaScriptObject
var detect_callback: JavaScriptObject
var vr_camera: Camera3D
var canvas_width: float
var canvas_height: float
var image_width: int
var image_height: int

func _ready() -> void:
	# 获取VR相机节点
	vr_camera = get_parent().get_node("CardboardVRCamera3D")
	
	# 设置回调函数
	image = Image.new()
	
	camera_callback = JavaScriptBridge.create_callback(update_camera)
	detect_callback = JavaScriptBridge.create_callback(update_detection)
	JavaScriptBridge.get_interface('window').camera_callback = camera_callback
	JavaScriptBridge.get_interface('window').detect_callback = detect_callback
		
	# 根据VR相机参数计算并设置画布大小
	calculate_canvas_size()
	
func calculate_canvas_size() -> void:
	if not vr_camera:
		return
	
	# 获取相机参数
	var fov = vr_camera.fov  # 垂直视场角（度）
	var near = vr_camera.near  # 近裁剪面距离
	var distance = abs(position.z)  # 画布到父节点的距离（相对位置）
	
	# 计算画布大小
	# 使用三角函数计算画布高度和宽度
	var fov_rad = deg_to_rad(fov)
	canvas_height = 2.0 * distance * tan(fov_rad / 2.0)
	
	# 获取视口宽高比
	var viewport = get_viewport()
	var viewport_size = viewport.get_visible_rect().size
	var aspect_ratio = viewport_size.x / viewport_size.y
	
	# 计算画布宽度
	canvas_width = canvas_height * aspect_ratio
	
	# 设置画布缩放（Sprite3D默认是1x1单位）
	scale = Vector3(canvas_width, canvas_height, 1.0)
	
	print("Canvas calculated - Width: ", canvas_width, ", Height: ", canvas_height)
	print("Canvas scale set to: ", scale)
	print("Canvas relative position: ", position)
	
func update_camera(args) -> void:
	var img_byte = Marshalls.base64_to_raw(args[0])
	if img_byte:
		image.load_webp_from_buffer(img_byte)
		
		# 获取图像尺寸
		image_width = image.get_width()
		image_height = image.get_height()
		
		# 创建适配后的图像（保持原比例，黑色填充）
		var adapted_image = create_adapted_image()
		
		# 设置纹理
		texture = ImageTexture.create_from_image(adapted_image)

func create_adapted_image() -> Image:
	# 计算图像宽高比
	var image_aspect = float(image_width) / float(image_height)
	var canvas_aspect = canvas_width / canvas_height
	
	# 创建新的图像，大小为画布大小（转换为像素）
	var adapted_image = Image.create(int(canvas_width * 100), int(canvas_height * 100), false, Image.FORMAT_RGBA8)
	
	# 填充黑色背景
	adapted_image.fill(Color.BLACK)
	
	# 计算缩放后的图像尺寸
	var scaled_width: int
	var scaled_height: int
	var offset_x: int
	var offset_y: int
	
	if image_aspect > canvas_aspect:
		# 图像比画布宽，按宽度缩放
		scaled_width = int(canvas_width * 100)
		scaled_height = int(scaled_width / image_aspect)
		offset_x = 0
		offset_y = (int(canvas_height * 100) - scaled_height) / 2
	else:
		# 图像比画布高，按高度缩放
		scaled_height = int(canvas_height * 100)
		scaled_width = int(scaled_height * image_aspect)
		offset_x = (int(canvas_width * 100) - scaled_width) / 2
		offset_y = 0
	
	# 缩放原始图像
	var resized_image = image
	if image_width != scaled_width or image_height != scaled_height:
		resized_image = image.duplicate()
		resized_image.resize(scaled_width, scaled_height, Image.INTERPOLATE_LANCZOS)
	
	# 将缩放后的图像复制到适配图像的中心位置
	for y in range(scaled_height):
		for x in range(scaled_width):
			var color = resized_image.get_pixel(x, y)
			adapted_image.set_pixel(offset_x + x, offset_y + y, color)
	
	return adapted_image

func update_detection(args) -> void:
	var detection_data = args[0]
	print("Hand detection data: ", detection_data)
	
	# 处理手部检测数据并显示关键点
	process_hand_landmarks(detection_data)

func process_hand_landmarks(detection_data) -> void:
	if not detection_data or not detection_data.hands or detection_data.hands.size() == 0:
		return
	
	# 获取第一只手的数据
	var hand_data = detection_data.hands[0]
	var landmarks = hand_data.landmarks
	
	# 获取大拇指和食指的关键点索引
	# MediaPipe手部关键点模型：
	# - 大拇指指尖: 4
	# - 食指指尖: 8
	var thumb_tip_index = 4
	var index_tip_index = 8
	
	if landmarks.size() > max(thumb_tip_index, index_tip_index):
		# 获取大拇指和食指的坐标
		var thumb_tip = landmarks[thumb_tip_index]
		var index_tip = landmarks[index_tip_index]
		
		# 将归一化坐标转换为画布上的3D坐标
		var thumb_pos_3d = convert_landmark_to_3d(thumb_tip)
		var index_pos_3d = convert_landmark_to_3d(index_tip)
		
		# 在控制台输出位置信息
		print("Thumb position: (", thumb_tip.x, ", ", thumb_tip.y, ") -> 3D: ", thumb_pos_3d)
		print("Index finger position: (", index_tip.x, ", ", index_tip.y, ") -> 3D: ", index_pos_3d)
		
		# 在画布上可视化显示关键点
		visualize_landmarks_on_canvas(thumb_pos_3d, index_pos_3d, hand_data.handedness)

func convert_landmark_to_3d(landmark) -> Vector3:
	# 将归一化的2D关键点坐标转换为画布上的3D坐标
	# 画布的局部坐标系：中心为(0,0)，范围为(-0.5,-0.5)到(0.5,0.5)
	var x = (landmark.x - 0.5) * canvas_width
	var y = (0.5 - landmark.y) * canvas_height  # Y轴翻转，因为图像坐标原点在左上角
	var z = 0.1  # 稍微向前偏移，避免与画布重叠
	
	return Vector3(x, y, z)

func visualize_landmarks_on_canvas(thumb_pos: Vector3, index_pos: Vector3, handedness: String) -> void:
	# 清除之前的可视化标记
	clear_visualization_markers()
	
	# 创建大拇指标记（红色球体）
	var thumb_marker = create_sphere_marker(thumb_pos, Color.RED, 0.1)
	add_child(thumb_marker)
	
	# 创建食指标记（绿色球体）
	var index_marker = create_sphere_marker(index_pos, Color.GREEN, 0.1)
	add_child(index_marker)
	
	# 创建连线（如果距离合适）
	var distance = thumb_pos.distance_to(index_pos)
	if distance < 2.0:  # 只在距离较近时显示连线
		var line = create_line_marker(thumb_pos, index_pos, Color.YELLOW, 0.02)
		add_child(line)
	
	# 显示手性信息
	print("Detected hand: ", handedness, " - Thumb-Index distance: ", distance)

func create_sphere_marker(position: Vector3, color: Color, radius: float) -> MeshInstance3D:
	var sphere = MeshInstance3D.new()
	var sphere_mesh = SphereMesh.new()
	sphere_mesh.radius = radius
	sphere_mesh.height = radius * 2
	sphere_mesh.material = StandardMaterial3D.new()
	sphere_mesh.material.albedo_color = color
	sphere.mesh = sphere_mesh
	sphere.position = position
	return sphere

func create_line_marker(start_pos: Vector3, end_pos: Vector3, color: Color, thickness: float) -> MeshInstance3D:
	var line = MeshInstance3D.new()
	var line_mesh = CylinderMesh.new()
	line_mesh.top_radius = thickness
	line_mesh.bottom_radius = thickness
	
	# 计算连线的方向和长度
	var direction = end_pos - start_pos
	var length = direction.length()
	line_mesh.height = length
	
	# 设置材质
	line_mesh.material = StandardMaterial3D.new()
	line_mesh.material.albedo_color = color
	
	line.mesh = line_mesh
	
	# 设置位置和旋转
	line.position = start_pos + direction * 0.5
	line.look_at(end_pos, Vector3.UP)
	
	return line

func clear_visualization_markers() -> void:
	# 清除所有可视化标记
	for child in get_children():
		if child is MeshInstance3D:
			child.queue_free()
