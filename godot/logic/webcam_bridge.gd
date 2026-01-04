extends Sprite3D

var image: Image
var camera_callback: JavaScriptObject
var detect_callback: JavaScriptObject
var vr_camera: Camera3D
var canvas_width: float
var canvas_height: float
var image_width: int
var image_height: int
var debug: bool

# Debug相关变量
var debug_thumb_index: bool = true
var debug_index_finger: bool = true
var debug_show_distance: bool = true
var debug_show_world_coords: bool = false
var debug_marker_size: float = 0.1
var debug_line_thickness: float = 0.02
var debug_update_interval: float = 0.1  # 秒
var debug_last_update_time: float = 0.0

func _ready() -> void:
	# 获取VR相机节点
	vr_camera = get_parent().get_node("CardboardVRCamera3D")
	
	# 设置回调函数
	image = Image.new()

	debug = false
	if not debug:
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

	# Debug输出原始数据
	if debug:
		print("Hand detection data received - Timestamp: ", detection_data.timestamp)
		print("Number of hands detected: ", detection_data.hands.size() if detection_data.hands else 0)

	# 处理手部检测数据并显示关键点
	process_hand_landmarks(detection_data)

func process_hand_landmarks(detection_data) -> void:
	if not detection_data or not detection_data.hands:
		if debug:
			print("No hands detected")
		return

	# 处理每只手
	for i in range(detection_data.hands.size()):
		var hand_data = detection_data.hands[i]
		process_single_hand(hand_data, i)

func process_single_hand(hand_data, hand_index: int) -> void:
	var landmarks = hand_data.landmarks
	var world_landmarks = hand_data.worldLandmarks

	# 获取大拇指和食指的关键点索引
	# MediaPipe手部关键点模型：
	# - 大拇指指尖: 4
	# - 食指指尖: 8
	# - 大拇指根部: 1
	# - 食指根部: 5
	var thumb_tip_index = 4
	var index_tip_index = 8
	var thumb_base_index = 1
	var index_base_index = 5

	# 检查是否有足够的关键点
	if landmarks.size() <= max(thumb_tip_index, index_tip_index):
		if debug:
			print("Hand ", hand_index, ": Not enough landmarks (", landmarks.size(), ")")
		return

	# 获取关键点坐标
	var thumb_tip = landmarks[thumb_tip_index]
	var index_tip = landmarks[index_tip_index]
	var thumb_base = landmarks[thumb_base_index]
	var index_base = landmarks[index_base_index]

	# 将归一化坐标转换为画布上的3D坐标
	var thumb_tip_3d = convert_landmark_to_3d(thumb_tip)
	var index_tip_3d = convert_landmark_to_3d(index_tip)
	var thumb_base_3d = convert_landmark_to_3d(thumb_base)
	var index_base_3d = convert_landmark_to_3d(index_base)

	# 计算距离和角度
	var tip_distance = thumb_tip_3d.distance_to(index_tip_3d)
	var base_distance = thumb_base_3d.distance_to(index_base_3d)

	# 计算向量
	var thumb_vector = thumb_tip_3d - thumb_base_3d
	var index_vector = index_tip_3d - index_base_3d

	# 计算角度（弧度）
	var angle_rad = thumb_vector.angle_to(index_vector)
	var angle_deg = rad_to_deg(angle_rad)

	# Debug输出
	if debug and Time.get_ticks_msec() - debug_last_update_time > debug_update_interval * 1000:
		debug_last_update_time = Time.get_ticks_msec()

		print("\n=== Hand ", hand_index, " Debug Info ===")
		print("Handedness: ", hand_data.handedness, " (Score: ", hand_data.handednessScore, ")")

		if debug_thumb_index:
			print("Thumb Tip - 2D: (", thumb_tip.x, ", ", thumb_tip.y,
				  ") Visibility: ", thumb_tip.visibility)
			print("Thumb Tip - 3D: ", thumb_tip_3d)
			print("Index Tip - 2D: (", index_tip.x, ", ", index_tip.y,
				  ") Visibility: ", index_tip.visibility)
			print("Index Tip - 3D: ", index_tip_3d)

		if debug_show_distance:
			print("Tip Distance: ", tip_distance)
			print("Base Distance: ", base_distance)
			print("Thumb-Index Angle: ", angle_deg, "°")

		if debug_show_world_coords and world_landmarks and world_landmarks.size() > thumb_tip_index:
			var thumb_world = world_landmarks[thumb_tip_index]
			var index_world = world_landmarks[index_tip_index]
			print("Thumb World Coords: (", thumb_world.x, ", ", thumb_world.y, ", ", thumb_world.z, ")")
			print("Index World Coords: (", index_world.x, ", ", index_world.y, ", ", index_world.z, ")")

		print("============================\n")

	# 在画布上可视化显示关键点
	visualize_landmarks_on_canvas(thumb_tip_3d, index_tip_3d, thumb_base_3d, index_base_3d,
								 hand_data.handedness, tip_distance, angle_deg, hand_index)

func convert_landmark_to_3d(landmark) -> Vector3:
	# 将归一化的2D关键点坐标转换为画布上的3D坐标
	# 画布的局部坐标系：中心为(0,0)，范围为(-0.5,-0.5)到(0.5,0.5)
	var x = (landmark.x - 0.5) * canvas_width
	var y = (0.5 - landmark.y) * canvas_height  # Y轴翻转，因为图像坐标原点在左上角
	var z = 0.1  # 稍微向前偏移，避免与画布重叠
	
	return Vector3(x, y, z)

func visualize_landmarks_on_canvas(thumb_tip_pos: Vector3, index_tip_pos: Vector3,
								   thumb_base_pos: Vector3, index_base_pos: Vector3,
								   handedness: String, tip_distance: float,
								   angle_deg: float, hand_index: int) -> void:
	# 清除之前的可视化标记
	clear_visualization_markers()

	# 根据手性设置颜色
	var thumb_color = Color.RED
	var index_color = Color.GREEN
	var base_color = Color(0.5, 0.5, 0.5)  # 灰色
	var line_color = Color.YELLOW

	if handedness == "Left":
		thumb_color = Color(1, 0.5, 0)  # 橙色
		index_color = Color(0, 1, 1)    # 青色
	elif handedness == "Right":
		thumb_color = Color(1, 0, 1)    # 紫色
		index_color = Color(1, 1, 0)    # 黄色

	# 创建大拇指标记
	if debug_thumb_index:
		var thumb_marker = create_sphere_marker(thumb_tip_pos, thumb_color, debug_marker_size)
		thumb_marker.name = "ThumbTip_" + str(hand_index)
		add_child(thumb_marker)

		# 大拇指根部标记
		var thumb_base_marker = create_sphere_marker(thumb_base_pos, base_color, debug_marker_size * 0.7)
		thumb_base_marker.name = "ThumbBase_" + str(hand_index)
		add_child(thumb_base_marker)

		# 大拇指连线
		var thumb_line = create_line_marker(thumb_base_pos, thumb_tip_pos, thumb_color, debug_line_thickness * 0.5)
		thumb_line.name = "ThumbLine_" + str(hand_index)
		add_child(thumb_line)

	# 创建食指标记
	if debug_index_finger:
		var index_marker = create_sphere_marker(index_tip_pos, index_color, debug_marker_size)
		index_marker.name = "IndexTip_" + str(hand_index)
		add_child(index_marker)

		# 食指根部标记
		var index_base_marker = create_sphere_marker(index_base_pos, base_color, debug_marker_size * 0.7)
		index_base_marker.name = "IndexBase_" + str(hand_index)
		add_child(index_base_marker)

		# 食指连线
		var index_line = create_line_marker(index_base_pos, index_tip_pos, index_color, debug_line_thickness * 0.5)
		index_line.name = "IndexLine_" + str(hand_index)
		add_child(index_line)

	# 创建指尖连线（如果距离合适）
	if debug_show_distance and tip_distance < 2.0:
		var tip_line = create_line_marker(thumb_tip_pos, index_tip_pos, line_color, debug_line_thickness)
		tip_line.name = "TipLine_" + str(hand_index)
		add_child(tip_line)

		# 创建根部连线
		var base_line = create_line_marker(thumb_base_pos, index_base_pos, line_color, debug_line_thickness * 0.7)
		base_line.name = "BaseLine_" + str(hand_index)
		add_child(base_line)

	# 显示手性信息
	if debug:
		print("Hand ", hand_index, ": ", handedness,
			  " - Tip Distance: ", tip_distance,
			  " - Angle: ", angle_deg, "°")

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

# Debug控制函数
func toggle_debug() -> void:
	debug = not debug
	print("Debug mode: ", "ON" if debug else "OFF")

func toggle_thumb_debug() -> void:
	debug_thumb_index = not debug_thumb_index
	print("Thumb debug: ", "ON" if debug_thumb_index else "OFF")

func toggle_index_debug() -> void:
	debug_index_finger = not debug_index_finger
	print("Index finger debug: ", "ON" if debug_index_finger else "OFF")

func toggle_distance_debug() -> void:
	debug_show_distance = not debug_show_distance
	print("Distance debug: ", "ON" if debug_show_distance else "OFF")

func toggle_world_coords() -> void:
	debug_show_world_coords = not debug_show_world_coords
	print("World coordinates debug: ", "ON" if debug_show_world_coords else "OFF")

func set_marker_size(size: float) -> void:
	debug_marker_size = size
	print("Marker size set to: ", size)

func set_line_thickness(thickness: float) -> void:
	debug_line_thickness = thickness
	print("Line thickness set to: ", thickness)

func set_update_interval(interval: float) -> void:
	debug_update_interval = interval
	print("Update interval set to: ", interval, " seconds")

# 打印当前debug状态
func print_debug_status() -> void:
	print("\n=== Current Debug Status ===")
	print("Debug mode: ", debug)
	print("Thumb debug: ", debug_thumb_index)
	print("Index finger debug: ", debug_index_finger)
	print("Distance debug: ", debug_show_distance)
	print("World coordinates: ", debug_show_world_coords)
	print("Marker size: ", debug_marker_size)
	print("Line thickness: ", debug_line_thickness)
	print("Update interval: ", debug_update_interval, "s")
	print("===========================\n")
